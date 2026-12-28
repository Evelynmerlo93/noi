import {
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { describe, expect, it } from 'vitest';

import { VerifiedEmailGuard } from './verified-email.guard.js';

describe('VerifiedEmailGuard', () => {
  const guard = new VerifiedEmailGuard();

  function createContext(
    user?: Partial<DecodedIdToken>,
    body: Record<string, unknown> = {},
  ): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          user,
          body,
        }),
      }),
    } as unknown as ExecutionContext;
  }

  it('should allow a user with a verified email', () => {
    const context = createContext({
      uid: 'firebase-user-123',
      email_verified: true,
    });

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should reject a user with an unverified email', () => {
    const context = createContext({
      uid: 'firebase-user-123',
      email_verified: false,
    });

    expect(() => guard.canActivate(context))
      .toThrow(ForbiddenException);
  });

  it('should reject a user without an email verification claim', () => {
    const context = createContext({
      uid: 'firebase-user-123',
    });

    expect(() => guard.canActivate(context))
      .toThrow(ForbiddenException);
  });

  it('should reject unauthenticated requests', () => {
    const context = createContext();

    expect(() => guard.canActivate(context))
      .toThrow(UnauthorizedException);
  });

  it('should ignore verification values supplied in the request body', () => {
    const context = createContext(
      {
        uid: 'firebase-user-123',
        email_verified: false,
      },
      {
        emailVerified: true,
        email_verified: true,
      },
    );

    expect(() => guard.canActivate(context))
      .toThrow(ForbiddenException);
  });
});