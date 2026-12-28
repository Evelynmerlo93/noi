import { randomUUID } from 'node:crypto';
import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import {
    afterAll,
    afterEach,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';

import { AuthService } from '../src/auth/auth.service.js';
import { PrismaModule } from '../src/prisma/prisma.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import {
    Role,
    VerificationStatus,
} from '../src/generated/prisma/enums.js';

describe('Shelter registration integration', () => {
    let module: TestingModule;
    let prisma: PrismaService;
    let authService: AuthService;

    const testUids: string[] = [];

    function createIdentity() {
        const uid = randomUUID();

        const identity = {
            uid: `test-shelter-${uid}`,
            email: `${uid}@example.com`,
        };

        testUids.push(identity.uid);

        return identity;
    }

    function createDto() {
        return {
            firstName: 'Test',
            lastName: 'Representative',
            locality: 'Barcelona',
            shelterName: 'Test Shelter',
            nif: `G${randomUUID().slice(0, 8).toUpperCase()}`,
            registrationNumber: `TEST-${randomUUID()}`,
            contactEmail: 'contact@example.com',
            contactPhone: '+34600123456',
            shelterLocality: 'Badalona',
            acceptTerms: true,
        };
    }

    beforeAll(async () => {
        module = await Test.createTestingModule({
            imports: [PrismaModule],
            providers: [AuthService],
        }).compile();

        prisma = module.get(PrismaService);
        authService = module.get(AuthService);

        await module.init();
    });

    beforeEach(() => {
        testUids.length = 0;
    });

    afterEach(async () => {
        if (testUids.length === 0) {
            return;
        }

        await prisma.$transaction(async (tx) => {
            const users = await tx.user.findMany({
                where: {
                    firebaseUid: {
                        in: testUids,
                    },
                },
                select: {
                    id: true,
                },
            });

            const userIds = users.map((user) => user.id);

            await tx.shelter.deleteMany({
                where: {
                    userId: {
                        in: userIds,
                    },
                },
            });

            await tx.user.deleteMany({
                where: {
                    id: {
                        in: userIds,
                    },
                },
            });
        });
    });

    afterAll(async () => {
        await module?.close();
    });

    it('should persist the user and pending shelter in PostgreSQL', async () => {
        const identity = createIdentity();
        const dto = createDto();

        const profile = await authService.registerShelter(
            identity,
            dto,
        );

        const savedUser = await prisma.user.findUnique({
            where: {
                firebaseUid: identity.uid,
            },
            include: {
                shelter: true,
            },
        });

        expect(savedUser).toMatchObject({
            id: profile.id,
            email: identity.email,
            firstName: dto.firstName,
            lastName: dto.lastName,
            locality: dto.locality,
            role: Role.SHELTER,
            shelter: {
                userId: profile.id,
                name: dto.shelterName,
                nif: dto.nif,
                registrationNumber: dto.registrationNumber,
                contactEmail: dto.contactEmail,
                contactPhone: dto.contactPhone,
                locality: dto.shelterLocality,
                verificationStatus: VerificationStatus.PENDING,
            },
        });

        expect(savedUser?.shelter?.id).toBe(
            profile.shelter?.id,
        );
    });

    it('should return the same user and shelter when registration is retried', async () => {
        const identity = createIdentity();
        const dto = createDto();

        const firstRegistration =
            await authService.registerShelter(identity, dto);

        const secondRegistration =
            await authService.registerShelter(identity, dto);

        expect(secondRegistration.id).toBe(
            firstRegistration.id,
        );

        expect(secondRegistration.shelter?.id).toBe(
            firstRegistration.shelter?.id,
        );

        const totalUsers = await prisma.user.count({
            where: {
                firebaseUid: identity.uid,
            },
        });

        const totalShelters = await prisma.shelter.count({
            where: {
                userId: firstRegistration.id,
            },
        });

        expect(totalUsers).toBe(1);
        expect(totalShelters).toBe(1);
    });

    it('should reject duplicate NIF without leaving an orphan user', async () => {
        const firstIdentity = createIdentity();
        const secondIdentity = createIdentity();
        const dto = createDto();

        const firstRegistration =
            await authService.registerShelter(
                firstIdentity,
                dto,
            );

        await expect(
            authService.registerShelter(
                secondIdentity,
                dto,
            ),
        ).rejects.toBeInstanceOf(ConflictException);

        const orphanUser = await prisma.user.findUnique({
            where: {
                firebaseUid: secondIdentity.uid,
            },
        });

        expect(orphanUser).toBeNull();

        const shelters = await prisma.shelter.findMany({
            where: {
                nif: dto.nif,
            },
        });

        expect(shelters).toHaveLength(1);
        expect(shelters[0].userId).toBe(firstRegistration.id);
    });

    it('should reject shelter registration for an existing adopter', async () => {
        const identity = createIdentity();
        const dto = createDto();

        const adopter = await authService.registerAdopter(
            identity,
            {
                firstName: dto.firstName,
                lastName: dto.lastName,
                locality: dto.locality,
                acceptTerms: true,
            },
        );

        await expect(
            authService.registerShelter(identity, dto),
        ).rejects.toBeInstanceOf(ConflictException);

        const savedUser = await prisma.user.findUnique({
            where: {
                id: adopter.id,
            },
            include: {
                shelter: true,
            },
        });

        expect(savedUser?.role).toBe(Role.ADOPTER);
        expect(savedUser?.shelter).toBeNull();
    });
});