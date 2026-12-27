import {
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import type { DecodedIdToken } from 'firebase-admin/auth';

import type { AuthenticatedRequest } from '../firebase/guards/firebase-auth/firebase-auth.guard.js';
import { Role } from '../generated/prisma/enums.js';
import { AuthController } from './auth.controller.js';
import type { AuthService } from './auth.service.js';

describe('AuthController', () => {
  let controller: AuthController;

  const authServiceMock = {
    registerAdopter: vi.fn(),
    getProfile: vi.fn(),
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

  const createRequest = (
    user?: Partial<DecodedIdToken>,
  ): AuthenticatedRequest => {
    return { user } as AuthenticatedRequest;
  };

  beforeEach(() => {
    vi.resetAllMocks();

    controller = new AuthController(
      authServiceMock as unknown as AuthService,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return the authenticated user with a verified email', () => {
    const request = createRequest({
      uid: 'user-123',
      email: 'adopter@example.com',
      email_verified: true,
    });

    expect(controller.getMe(request)).toEqual({
      uid: 'user-123',
      email: 'adopter@example.com',
      emailVerified: true,
    });
  });

  it('should return the authenticated user with an unverified email', () => {
    const request = createRequest({
      uid: 'user-123',
      email: 'adopter@example.com',
      email_verified: false,
    });

    expect(controller.getMe(request)).toEqual({
      uid: 'user-123',
      email: 'adopter@example.com',
      emailVerified: false,
    });
  });

  it('should return null when the user has no email', () => {
    const request = createRequest({
      uid: 'user-123',
      email_verified: false,
    });

    expect(controller.getMe(request)).toEqual({
      uid: 'user-123',
      email: null,
      emailVerified: false,
    });
  });

  it('should default emailVerified to false when it is missing', () => {
    const request = createRequest({
      uid: 'user-123',
      email: 'adopter@example.com',
    });

    expect(controller.getMe(request)).toEqual({
      uid: 'user-123',
      email: 'adopter@example.com',
      emailVerified: false,
    });
  });

  it('should throw UnauthorizedException when the user is missing', () => {
    expect(() => controller.getMe(createRequest())).toThrow(
      UnauthorizedException,
    );
  });

  it('should return the authenticated user profile', async () => {
    const request = createRequest({
      uid: 'user-123',
      email: 'adopter@example.com',
    });

    authServiceMock.getProfile.mockResolvedValue(profile);

    const result = await controller.getProfile(request);

    expect(result).toEqual(profile);

    expect(
      authServiceMock.getProfile,
    ).toHaveBeenCalledExactlyOnceWith('user-123');
  });

  it('should reject profile requests when the user is missing', () => {
    expect(() => controller.getProfile(createRequest())).toThrow(
      UnauthorizedException,
    );

    expect(authServiceMock.getProfile).not.toHaveBeenCalled();
  });

  it('should propagate profile not found errors', async () => {
    const request = createRequest({
      uid: 'user-123',
    });

    authServiceMock.getProfile.mockRejectedValue(
      new NotFoundException('User profile not found'),
    );

    await expect(
      controller.getProfile(request),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should delegate adopter registration to AuthService', async () => {
    const request = createRequest({
      uid: 'user-123',
      email: 'adopter@example.com',
    });

    authServiceMock.registerAdopter.mockResolvedValue(profile);

    const result = await controller.registerAdopter(request, dto);

    expect(result).toEqual(profile);

    expect(
      authServiceMock.registerAdopter,
    ).toHaveBeenCalledExactlyOnceWith(request.user, dto);
  });

  it('should reject registration when the user is missing', () => {
    expect(() =>
      controller.registerAdopter(createRequest(), dto),
    ).toThrow(UnauthorizedException);

    expect(
      authServiceMock.registerAdopter,
    ).not.toHaveBeenCalled();
  });

  it('should propagate registration service errors', async () => {
    const request = createRequest({
      uid: 'user-123',
      email: 'adopter@example.com',
    });

    const error = new Error('Registration failed');

    authServiceMock.registerAdopter.mockRejectedValue(error);

    await expect(
      controller.registerAdopter(request, dto),
    ).rejects.toBe(error);
  });
});