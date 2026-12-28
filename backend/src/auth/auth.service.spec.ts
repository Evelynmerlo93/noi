import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { Role } from '../generated/prisma/enums.js';

describe('AuthService', () => {
  let service: AuthService;

  const prismaMock = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };

  const identity = {
    uid: 'firebase-user-123',
    email: 'adopter@example.com',
  };

  const dto = {
    firstName: 'Test',
    lastName: 'Adopter',
    locality: 'Barcelona',
    acceptTerms: true,
  };

  const profile = {
    id: 'database-user-123',
    firstName: 'Test',
    lastName: 'Adopter',
    email: 'adopter@example.com',
    locality: 'Barcelona',
    role: Role.ADOPTER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  function uniqueConstraintError() {
    return new Prisma.PrismaClientKnownRequestError(
      'Unique constraint failed',
      {
        code: 'P2002',
        clientVersion: '7.10.1',
      },
    );
  }

  beforeEach(async () => {
    vi.resetAllMocks();

    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue(profile);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return the profile associated with the Firebase UID', async () => {
    prismaMock.user.findUnique.mockResolvedValue(profile);

    const result = await service.getProfile(identity.uid);

    expect(result).toEqual(profile);

    expect(
      prismaMock.user.findUnique,
    ).toHaveBeenCalledExactlyOnceWith({
      where: {
        firebaseUid: identity.uid,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        locality: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when the profile does not exist', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(
      service.getProfile(identity.uid),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('should propagate unexpected errors when retrieving a profile', async () => {
    const error = new Error('Database connection failed');

    prismaMock.user.findUnique.mockRejectedValue(error);

    await expect(
      service.getProfile(identity.uid),
    ).rejects.toBe(error);
  });

  it('should create an adopter profile with the server-assigned role', async () => {
    const result = await service.registerAdopter(identity, dto);

    expect(result).toEqual(profile);

    expect(prismaMock.user.create).toHaveBeenCalledExactlyOnceWith({
      data: {
        firebaseUid: identity.uid,
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: identity.email,
        locality: dto.locality,
        role: Role.ADOPTER,
      },
      select: expect.any(Object),
    });
  });

  it('should normalize the authenticated email', async () => {
    await service.registerAdopter(
      {
        ...identity,
        email: ' Adopter@Example.com ',
      },
      dto,
    );

    expect(prismaMock.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'adopter@example.com',
        }),
      }),
    );
  });

  it('should reject an identity without an email', async () => {
    await expect(
      service.registerAdopter(
        { uid: identity.uid },
        dto,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('should return an existing adopter without creating a duplicate', async () => {
    prismaMock.user.findUnique.mockResolvedValue(profile);

    const result = await service.registerAdopter(identity, dto);

    expect(result).toEqual(profile);
    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('should reject an existing account with a different role', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      ...profile,
      role: Role.ADMIN,
    });

    await expect(
      service.registerAdopter(identity, dto),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('should reject an existing profile with a different email', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      ...profile,
      email: 'different@example.com',
    });

    await expect(
      service.registerAdopter(identity, dto),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('should recover the profile after a concurrent registration', async () => {
    prismaMock.user.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(profile);

    prismaMock.user.create.mockRejectedValue(
      uniqueConstraintError(),
    );

    await expect(
      service.registerAdopter(identity, dto),
    ).resolves.toEqual(profile);
  });

  it('should reject an unresolved unique constraint conflict', async () => {
    prismaMock.user.create.mockRejectedValue(
      uniqueConstraintError(),
    );

    await expect(
      service.registerAdopter(identity, dto),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('should propagate unexpected database errors', async () => {
    const error = new Error('Database connection failed');

    prismaMock.user.create.mockRejectedValue(error);

    await expect(
      service.registerAdopter(identity, dto),
    ).rejects.toBe(error);
  });
});