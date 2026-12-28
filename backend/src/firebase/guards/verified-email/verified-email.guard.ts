import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import type {
  AuthenticatedRequest,
} from '../firebase-auth/firebase-auth.guard.js';

@Injectable()
export class VerifiedEmailGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest>();

    const user = request.user;

    if (!user) {
      throw new UnauthorizedException(
        'Authentication required',
      );
    }

    if (user.email_verified !== true) {
      throw new ForbiddenException(
        'Email verification required',
      );
    }

    return true;
  }
}