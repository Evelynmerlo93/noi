
import { UnauthorizedException } from '@nestjs/common';
import type { DecodedIdToken } from 'firebase-admin/auth';
import type { AuthenticatedRequest } from '../firebase/guards/firebase-auth/firebase-auth.guard.js';
import { AuthController } from './auth.controller.js';

describe('AuthController', () => {
  let controller: AuthController;

  const createRequest = (
    user?: Partial<DecodedIdToken>,
  ): AuthenticatedRequest => {
    return {
      user,
    } as AuthenticatedRequest;
  };

  beforeEach(() => {
    controller = new AuthController();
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
    const request = createRequest();

    expect(() => controller.getMe(request)).toThrow(
      UnauthorizedException,
    );
  });
});
