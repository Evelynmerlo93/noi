import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service.js';
import {
    Role,
    VerificationStatus,
} from '../../../generated/prisma/enums.js';

import type {
    AuthenticatedRequest,
} from '../../../firebase/guards/firebase-auth/firebase-auth.guard.js';

export interface ApprovedShelterRequest extends AuthenticatedRequest {
    approvedShelterId?: string;
}

@Injectable()
export class ApprovedShelterGuard implements CanActivate {
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    async canActivate(
        context: ExecutionContext,
    ): Promise<boolean> {
        const request = context
            .switchToHttp()
            .getRequest<ApprovedShelterRequest>();

        if (!request.user?.uid) {
            throw new UnauthorizedException(
                'Authentication required',
            );
        }

        const user = await this.prisma.user.findUnique({
            where: {
                firebaseUid: request.user.uid,
            },
            select: {
                role: true,
                shelter: {
                    select: {
                        id: true,
                        verificationStatus: true,
                    },
                },
            },
        });

        if (
            user?.role !== Role.SHELTER ||
            !user.shelter ||
            user.shelter.verificationStatus !== VerificationStatus.APPROVED
        ) {
            throw new ForbiddenException(
                'An approved shelter is required',
            );
        }

        request.approvedShelterId = user.shelter.id;

        return true;
    }
}