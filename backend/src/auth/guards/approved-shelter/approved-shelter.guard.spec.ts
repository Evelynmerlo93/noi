import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    ForbiddenException,
    UnauthorizedException,
} from '@nestjs/common';

import type { ExecutionContext } from '@nestjs/common';

import {
    Role,
    VerificationStatus,
} from '../../../generated/prisma/enums.js';

import type { PrismaService } from '../../../prisma/prisma.service.js';

import { ApprovedShelterGuard } from './approved-shelter.guard.js';

describe('ApprovedShelterGuard', () => {
    let guard: ApprovedShelterGuard;

    const prismaMock = {
        user: {
            findUnique: vi.fn(),
        },
    };

    const firebaseUid = 'firebase-user-123';
    const shelterId = 'shelter-123';

    const approvedUser = {
        role: Role.SHELTER,
        shelter: {
            id: shelterId,
            verificationStatus: VerificationStatus.APPROVED,
        },
    };

    function createContext(request: {
        user?: { uid: string };
        approvedShelterId?: string;
    }): ExecutionContext {
        return {
            switchToHttp: () => ({
                getRequest: () => request,
            }),
        } as unknown as ExecutionContext;
    }

    beforeEach(() => {
        vi.resetAllMocks();

        guard = new ApprovedShelterGuard(
            prismaMock as unknown as PrismaService,
        );
    });

    it('should be defined', () => {
        expect(guard).toBeDefined();
    });

    it.each([
        undefined,
        { uid: '' },
    ])(
        'should reject requests without an authenticated UID',
        async (user) => {
            const context = createContext({ user });

            await expect(guard.canActivate(context))
                .rejects.toThrow(UnauthorizedException);

            expect(prismaMock.user.findUnique)
                .not.toHaveBeenCalled();
        },
    );

    it('should reject a user without a database profile', async () => {
        prismaMock.user.findUnique.mockResolvedValue(null);

        const context = createContext({
            user: { uid: firebaseUid },
        });

        await expect(guard.canActivate(context))
            .rejects.toThrow(ForbiddenException);
    });

    it.each([
        Role.ADOPTER,
        Role.ADMIN,
    ])(
        'should reject a user with role %s',
        async (role) => {
            prismaMock.user.findUnique.mockResolvedValue({
                ...approvedUser,
                role,
            });

            const context = createContext({
                user: { uid: firebaseUid },
            });

            await expect(guard.canActivate(context))
                .rejects.toThrow(ForbiddenException);
        },
    );

    it('should reject a shelter user without a shelter profile', async () => {
        prismaMock.user.findUnique.mockResolvedValue({
            role: Role.SHELTER,
            shelter: null,
        });

        const context = createContext({
            user: { uid: firebaseUid },
        });

        await expect(guard.canActivate(context))
            .rejects.toThrow(ForbiddenException);
    });

    it.each([
        VerificationStatus.PENDING,
        VerificationStatus.REJECTED,
    ])(
        'should reject a shelter with status %s',
        async (verificationStatus) => {
            prismaMock.user.findUnique.mockResolvedValue({
                role: Role.SHELTER,
                shelter: {
                    id: shelterId,
                    verificationStatus,
                },
            });

            const context = createContext({
                user: { uid: firebaseUid },
            });

            await expect(guard.canActivate(context))
                .rejects.toThrow(ForbiddenException);
        },
    );

    it('should grant access and assign the approved shelter ID', async () => {
        prismaMock.user.findUnique.mockResolvedValue(
            approvedUser,
        );

        const request = {
            user: { uid: firebaseUid },
            approvedShelterId: 'untrusted-shelter-id',
        };

        const context = createContext(request);

        await expect(guard.canActivate(context))
            .resolves.toBe(true);

        expect(request.approvedShelterId)
            .toBe(shelterId);

        expect(prismaMock.user.findUnique)
            .toHaveBeenCalledExactlyOnceWith({
                where: {
                    firebaseUid,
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
    });

    it('should propagate unexpected database errors', async () => {
        prismaMock.user.findUnique.mockRejectedValue(
            new Error('Database connection failed'),
        );

        const context = createContext({
            user: { uid: firebaseUid },
        });

        await expect(guard.canActivate(context))
            .rejects.toThrow('Database connection failed');
    });
});