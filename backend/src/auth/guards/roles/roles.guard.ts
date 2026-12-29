import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Role } from '../../../generated/prisma/enums.js';

import type {
    AuthenticatedRequest,
} from '../../../firebase/guards/firebase-auth/firebase-auth.guard.js';

import { ROLES_KEY } from '../../decorators/roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly prisma: PrismaService,
    ) { }

    async canActivate(
        context: ExecutionContext,
    ): Promise<boolean> {
        const requiredRoles =
            this.reflector.getAllAndOverride<Role[]>(
                ROLES_KEY,
                [
                    context.getHandler(),
                    context.getClass(),
                ],
            );

        const request = context
            .switchToHttp()
            .getRequest<AuthenticatedRequest>();

        if (!request.user?.uid) {
            throw new UnauthorizedException(
                'Authentication required',
            );
        }

        if (!requiredRoles?.length) {
            throw new ForbiddenException(
                'Access denied',
            );
        }

        const user = await this.prisma.user.findUnique({
            where: {
                firebaseUid: request.user.uid,
            },
            select: {
                role: true,
            },
        });

        if (!user || !requiredRoles.includes(user.role)) {
            throw new ForbiddenException(
                'Insufficient permissions',
            );
        }

        return true;
    }
}