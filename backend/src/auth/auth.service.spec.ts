import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import {
  Role,
  VerificationStatus,
} from '../generated/prisma/enums.js';

describe('AuthService', () => {
  let service: AuthService;

  const prismaMock = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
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

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return the profile associated with the Firebase UID', async () => {
    const expectedProfile = {
      ...profile,
      shelter: null,
    };

    prismaMock.user.findUnique.mockResolvedValue(expectedProfile);

    const result = await service.getProfile(identity.uid);

    expect(result).toEqual(expectedProfile);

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
        shelter: {
          select: {
            id: true,
            name: true,
            nif: true,
            verificationStatus: true,
            rejectionReason: true,
          },
        },
      },
    });

    expect(prismaMock.user.create).not.toHaveBeenCalled();
    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it('should return the rejection reason for a rejected shelter', async () => {
    const shelterUid = 'firebase-shelter-123';

    const rejectedProfile = {
      ...profile,
      role: Role.SHELTER,
      email: 'shelter@example.com',
      shelter: {
        id: 'database-shelter-123',
        name: 'Protectora de prueba',
        nif: 'G12345678',
        verificationStatus: VerificationStatus.REJECTED,
        rejectionReason: 'Registration documents are incomplete',
      },
    };

    prismaMock.user.findUnique.mockResolvedValue(
      rejectedProfile,
    );

    await expect(
      service.getProfile(shelterUid),
    ).resolves.toEqual(rejectedProfile);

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
        termsAcceptedAt: expect.any(Date),
        termsVersion: '1.0',
      },
      select: expect.any(Object),
    });
  });

  it('should record the server-generated terms acceptance date and version for an adopter', async () => {
    const acceptedAt = new Date('2026-12-30T20:00:00.000Z');

    vi.useFakeTimers({
      toFake: ['Date'],
    });

    vi.setSystemTime(acceptedAt);

    await service.registerAdopter(identity, dto);

    expect(prismaMock.user.create)
      .toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          data: expect.objectContaining({
            termsAcceptedAt: acceptedAt,
            termsVersion: '1.0',
          }),
        }),
      );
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
    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it('should not overwrite the terms acceptance of an existing adopter', async () => {
    prismaMock.user.findUnique.mockResolvedValue(profile);

    vi.useFakeTimers({
      toFake: ['Date'],
    });

    vi.setSystemTime(new Date('2027-01-15T10:00:00.000Z'));

    await expect(
      service.registerAdopter(identity, dto),
    ).resolves.toEqual(profile);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
    expect(prismaMock.user.update).not.toHaveBeenCalled();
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

    expect(prismaMock.user.update).not.toHaveBeenCalled();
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

  describe('registerShelter', () => {
    const shelterIdentity = {
      uid: 'firebase-shelter-123',
      email: 'shelter@example.com',
    };

    const shelterDto = {
      firstName: 'Ana',
      lastName: 'Garcia',
      locality: 'Barcelona',
      shelterName: 'Protectora de prueba',
      nif: 'G12345678',
      registrationNumber: 'REG-001',
      contactEmail: 'contact@example.com',
      contactPhone: '+34600123456',
      shelterLocality: 'Badalona',
      website: 'https://example.com',
      publicAddress: 'Calle de prueba 10',
      acceptTerms: true,
    };

    const shelterProfile = {
      ...profile,
      firstName: shelterDto.firstName,
      lastName: shelterDto.lastName,
      email: shelterIdentity.email,
      role: Role.SHELTER,
      shelter: {
        id: 'database-shelter-123',
        name: shelterDto.shelterName,
        nif: shelterDto.nif,
        verificationStatus: VerificationStatus.PENDING,
        rejectionReason: null,
      },
    };

    it('should create a user and a pending shelter together', async () => {
      prismaMock.user.create.mockResolvedValue(shelterProfile);

      const result = await service.registerShelter(
        shelterIdentity,
        shelterDto,
      );

      expect(result).toEqual(shelterProfile);

      expect(prismaMock.user.create)
        .toHaveBeenCalledExactlyOnceWith({
          data: {
            firebaseUid: shelterIdentity.uid,
            firstName: shelterDto.firstName,
            lastName: shelterDto.lastName,
            email: shelterIdentity.email,
            locality: shelterDto.locality,
            role: Role.SHELTER,
            termsAcceptedAt: expect.any(Date),
            termsVersion: '1.0',
            shelter: {
              create: {
                name: shelterDto.shelterName,
                nif: shelterDto.nif,
                registrationNumber: shelterDto.registrationNumber,
                contactEmail: shelterDto.contactEmail,
                contactPhone: shelterDto.contactPhone,
                locality: shelterDto.shelterLocality,
                website: shelterDto.website,
                publicAddress: shelterDto.publicAddress,
                verificationStatus: VerificationStatus.PENDING,
              },
            },
          },
          select: expect.objectContaining({
            shelter: {
              select: {
                id: true,
                name: true,
                nif: true,
                verificationStatus: true,
                rejectionReason: true,
              },
            },
          }),
        });
    });

    it('should record the server-generated terms acceptance date and version for a shelter', async () => {
      const acceptedAt = new Date('2026-12-30T20:00:00.000Z');

      vi.useFakeTimers({
        toFake: ['Date'],
      });

      vi.setSystemTime(acceptedAt);

      prismaMock.user.create.mockResolvedValue(shelterProfile);

      await service.registerShelter(
        shelterIdentity,
        shelterDto,
      );

      expect(prismaMock.user.create)
        .toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({
            data: expect.objectContaining({
              termsAcceptedAt: acceptedAt,
              termsVersion: '1.0',
            }),
          }),
        );
    });

    it('should normalize the authenticated email', async () => {
      prismaMock.user.create.mockResolvedValue(shelterProfile);

      await service.registerShelter(
        {
          ...shelterIdentity,
          email: ' SHELTER@EXAMPLE.COM ',
        },
        shelterDto,
      );

      expect(prismaMock.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            email: 'shelter@example.com',
          }),
        }),
      );
    });

    it('should reject an identity without an email', async () => {
      await expect(
        service.registerShelter(
          { uid: shelterIdentity.uid },
          shelterDto,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it('should return an existing shelter without duplication', async () => {
      prismaMock.user.findUnique.mockResolvedValue(shelterProfile);

      await expect(
        service.registerShelter(
          shelterIdentity,
          shelterDto,
        ),
      ).resolves.toEqual(shelterProfile);

      expect(prismaMock.user.create).not.toHaveBeenCalled();
      expect(prismaMock.user.update).not.toHaveBeenCalled();
    });

    it('should not overwrite the terms acceptance of an existing shelter', async () => {
      prismaMock.user.findUnique.mockResolvedValue(shelterProfile);

      vi.useFakeTimers({
        toFake: ['Date'],
      });

      vi.setSystemTime(new Date('2027-01-15T10:00:00.000Z'));

      await expect(
        service.registerShelter(
          shelterIdentity,
          shelterDto,
        ),
      ).resolves.toEqual(shelterProfile);

      expect(prismaMock.user.create).not.toHaveBeenCalled();
      expect(prismaMock.user.update).not.toHaveBeenCalled();
    });

    it.each([
      { role: Role.ADOPTER },
      { role: Role.ADMIN },
      { email: 'different@example.com' },
      { shelter: null },
      {
        shelter: {
          ...shelterProfile.shelter,
          nif: 'G87654321',
        },
      },
    ])(
      'should reject an incompatible existing account: %j',
      async (changes) => {
        prismaMock.user.findUnique.mockResolvedValue({
          ...shelterProfile,
          ...changes,
        });

        await expect(
          service.registerShelter(
            shelterIdentity,
            shelterDto,
          ),
        ).rejects.toBeInstanceOf(ConflictException);

        expect(prismaMock.user.create).not.toHaveBeenCalled();
      },
    );

    it('should recover after a concurrent registration', async () => {
      prismaMock.user.findUnique
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(shelterProfile);

      prismaMock.user.create.mockRejectedValue(
        uniqueConstraintError(),
      );

      await expect(
        service.registerShelter(
          shelterIdentity,
          shelterDto,
        ),
      ).resolves.toEqual(shelterProfile);

      expect(prismaMock.user.update).not.toHaveBeenCalled();
    });

    it('should reject an unresolved unique constraint conflict', async () => {
      prismaMock.user.create.mockRejectedValue(
        uniqueConstraintError(),
      );

      await expect(
        service.registerShelter(
          shelterIdentity,
          shelterDto,
        ),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('should propagate unexpected database errors', async () => {
      const error = new Error('Database connection failed');

      prismaMock.user.create.mockRejectedValue(error);

      await expect(
        service.registerShelter(
          shelterIdentity,
          shelterDto,
        ),
      ).rejects.toBe(error);
    });
  });
});