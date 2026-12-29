import {
    ForbiddenException,
    UnauthorizedException,
    type ExecutionContext,
} from '@nestjs/common';
import type { Reflector } from '@nestjs/core';

import { RolesGuard } from './roles.guard.js';
import { ROLES_KEY } from '../../decorators/roles.decorator.js';
import { Role } from '../../../generated/prisma/enums.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';

describe('RolesGuard', () => {
    let guard: RolesGuard;

    const reflectorMock = {
        getAllAndOverride: vi.fn(),
    };

    const prismaMock = {
        user: {
            findUnique: vi.fn(),
        },
    };

    const handler = () => undefined;

    class TestController { }

    function createContext(uid?: string): ExecutionContext {
        return {
            getHandler: () => handler,
            getClass: () => TestController,
            switchToHttp: () => ({
                getRequest: () => ({
                    user: uid ? { uid } : undefined,
                }),
            }),
        } as unknown as ExecutionContext;
    }

    beforeEach(() => {
        vi.resetAllMocks();

        reflectorMock.getAllAndOverride.mockReturnValue([
            Role.ADMIN,
        ]);

        prismaMock.user.findUnique.mockResolvedValue({
            role: Role.ADMIN,
        });

        guard = new RolesGuard(
            reflectorMock as unknown as Reflector,
            prismaMock as unknown as PrismaService,
        );
    });

    it('should be defined', () => {
        expect(guard).toBeDefined();
    });

    it('should reject unauthenticated requests', async () => {
        await expect(
            guard.canActivate(createContext()),
        ).rejects.toBeInstanceOf(UnauthorizedException);

        expect(
            prismaMock.user.findUnique,
        ).not.toHaveBeenCalled();
    });

    it.each([undefined, []])(
        'should reject requests without configured roles',
        async (requiredRoles) => {
            reflectorMock.getAllAndOverride.mockReturnValue(
                requiredRoles,
            );

            await expect(
                guard.canActivate(createContext('firebase-user-123')),
            ).rejects.toBeInstanceOf(ForbiddenException);

            expect(
                prismaMock.user.findUnique,
            ).not.toHaveBeenCalled();
        },
    );

    it('should retrieve role metadata from the handler and controller', async () => {
        await guard.canActivate(
            createContext('firebase-user-123'),
        );

        expect(
            reflectorMock.getAllAndOverride,
        ).toHaveBeenCalledExactlyOnceWith(
            ROLES_KEY,
            [handler, TestController],
        );
    });

    it('should retrieve the role using the authenticated Firebase UID', async () => {
        await guard.canActivate(
            createContext('firebase-user-123'),
        );

        expect(
            prismaMock.user.findUnique,
        ).toHaveBeenCalledExactlyOnceWith({
            where: {
                firebaseUid: 'firebase-user-123',
            },
            select: {
                role: true,
            },
        });
    });

    it('should reject authenticated users without a database profile', async () => {
        prismaMock.user.findUnique.mockResolvedValue(null);

        await expect(
            guard.canActivate(createContext('firebase-user-123')),
        ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it.each([
        Role.ADOPTER,
        Role.SHELTER,
    ])(
        'should prevent a %s user from accessing administrator resources',
        async (role) => {
            prismaMock.user.findUnique.mockResolvedValue({
                role,
            });

            await expect(
                guard.canActivate(createContext('firebase-user-123')),
            ).rejects.toBeInstanceOf(ForbiddenException);
        },
    );

    it('should grant access to an administrator', async () => {
        await expect(
            guard.canActivate(createContext('firebase-user-123')),
        ).resolves.toBe(true);
    });

    it('should grant access when the user has one of the allowed roles', async () => {
        reflectorMock.getAllAndOverride.mockReturnValue([
            Role.ADMIN,
            Role.SHELTER,
        ]);

        prismaMock.user.findUnique.mockResolvedValue({
            role: Role.SHELTER,
        });

        await expect(
            guard.canActivate(createContext('firebase-user-123')),
        ).resolves.toBe(true);
    });

    it('should propagate unexpected database errors', async () => {
        const error = new Error('Database connection failed');

        prismaMock.user.findUnique.mockRejectedValue(error);

        await expect(
            guard.canActivate(createContext('firebase-user-123')),
        ).rejects.toBe(error);
    });
});