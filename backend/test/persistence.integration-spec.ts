import { randomUUID } from 'node:crypto';
import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { AuthService } from '../src/auth/auth.service.js';
import { PrismaModule } from '../src/prisma/prisma.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import type { Prisma } from '../src/generated/prisma/client.js';

describe('Database persistence integration', () => {
    let module: TestingModule;
    let prisma: PrismaService;

    const rollback = new Error('TEST_ROLLBACK');

    beforeAll(async () => {
        module = await Test.createTestingModule({
            imports: [PrismaModule],
        }).compile();

        prisma = module.get(PrismaService);

        await module.init();
    });

    afterAll(async () => {
        await module?.close();
    });

    async function withRollback(
        test: (tx: Prisma.TransactionClient) => Promise<void>,
    ): Promise<void> {
        try {
            await prisma.$transaction(
                async (tx) => {
                    await test(tx);
                    throw rollback;
                },
                { timeout: 20000 },
            );
        } catch (error) {
            if (error !== rollback) {
                throw error;
            }
        }
    }

    async function createUser(
        tx: Prisma.TransactionClient,
        role: 'ADOPTER' | 'SHELTER' = 'ADOPTER',
    ) {
        const uid = randomUUID();

        return tx.user.create({
            data: {
                firebaseUid: `test-${uid}`,
                firstName: 'Test',
                lastName: 'User',
                email: `${uid}@example.com`,
                locality: 'Barcelona',
                role,
            },
        });
    }

    async function createShelter(tx: Prisma.TransactionClient) {
        const user = await createUser(tx, 'SHELTER');

        return tx.shelter.create({
            data: {
                userId: user.id,
                name: 'Test Shelter',
                nif: `TEST-${randomUUID()}`,
                registrationNumber: `TEST-${randomUUID()}`,
                contactEmail: user.email,
                contactPhone: '000000000',
                locality: 'Barcelona',
                verificationStatus: 'APPROVED',
            },
        });
    }

    async function createCat(tx: Prisma.TransactionClient) {
        const shelter = await createShelter(tx);

        return tx.cat.create({
            data: {
                shelterId: shelter.id,
                name: 'Test Cat',
                birthDate: new Date('2023-01-01'),
                isBirthDateEstimated: true,
                sex: 'MALE',
                size: 'MEDIUM',
                photoUrl: 'https://example.com/cat.jpg',
                story: 'Integration test cat',
                personality: ['CALM'],
                activityLevel: 'MEDIUM',
                hasSpecialNeeds: false,
                intakeDate: new Date('2026-01-01'),
            },
        });
    }

    async function createRequest(
        tx: Prisma.TransactionClient,
        userId: string,
        catId: string,
        status: 'PENDING' | 'ACCEPTED' = 'PENDING',
    ) {
        return tx.adoptionRequest.create({
            data: {
                userId,
                catId,
                contactPhone: '000000000',
                housingType: 'FLAT',
                hasChildren: false,
                hasPets: false,
                hoursAlone: 'LESS_THAN_4',
                hasExperience: true,
                motivation: 'Integration test',
                status,
            },
        });
    }

    it('should create and retrieve a user', async () => {
        await withRollback(async (tx) => {
            const user = await createUser(tx);

            const savedUser = await tx.user.findUnique({
                where: { id: user.id },
            });

            expect(savedUser?.email).toBe(user.email);
            expect(savedUser?.role).toBe('ADOPTER');
        });
    });

    it('should create a cat related to a shelter', async () => {
        await withRollback(async (tx) => {
            const cat = await createCat(tx);

            const savedCat = await tx.cat.findUnique({
                where: { id: cat.id },
                include: { shelter: true },
            });

            expect(savedCat?.shelter.name).toBe('Test Shelter');
            expect(savedCat?.status).toBe('AVAILABLE');
        });
    });

    it('should prevent duplicate favorites', async () => {
        await expect(
            withRollback(async (tx) => {
                const user = await createUser(tx);
                const cat = await createCat(tx);

                const data = {
                    userId: user.id,
                    catId: cat.id,
                };

                await tx.favorite.create({ data });
                await tx.favorite.create({ data });
            }),
        ).rejects.toMatchObject({
            code: 'P2002',
        });
    });

    it('should prevent duplicate user emails', async () => {
        await expect(
            withRollback(async (tx) => {
                const user = await createUser(tx);

                await tx.user.create({
                    data: {
                        firebaseUid: `test-${randomUUID()}`,
                        firstName: 'Duplicate',
                        lastName: 'User',
                        email: user.email,
                        locality: 'Barcelona',
                        role: 'ADOPTER',
                    },
                });
            }),
        ).rejects.toMatchObject({
            code: 'P2002',
        });
    });

    it('should prevent duplicate active adoption requests', async () => {
        await expect(
            withRollback(async (tx) => {
                const user = await createUser(tx);
                const cat = await createCat(tx);

                await createRequest(tx, user.id, cat.id);
                await createRequest(tx, user.id, cat.id);
            }),
        ).rejects.toMatchObject({
            code: 'P2002',
        });
    });

    it('should prevent two accepted requests for the same cat', async () => {
        await expect(
            withRollback(async (tx) => {
                const firstUser = await createUser(tx);
                const secondUser = await createUser(tx);
                const cat = await createCat(tx);

                await createRequest(
                    tx,
                    firstUser.id,
                    cat.id,
                    'ACCEPTED',
                );

                await createRequest(
                    tx,
                    secondUser.id,
                    cat.id,
                    'ACCEPTED',
                );
            }),
        ).rejects.toMatchObject({
            code: 'P2002',
        });
    });

    it('should reject invalid activity dates', async () => {
        await expect(
            withRollback(async (tx) => {
                const shelter = await createShelter(tx);

                await tx.activity.create({
                    data: {
                        shelterId: shelter.id,
                        title: 'Test Activity',
                        description: 'Integration test',
                        startsAt: new Date('2027-01-20T10:00:00Z'),
                        endsAt: new Date('2027-01-19T10:00:00Z'),
                        location: 'Barcelona',
                    },
                });
            }),
        ).rejects.toThrow(/Activity_valid_dates/);
    });

    it('should reject invalid shelter coordinates', async () => {
        await expect(
            withRollback(async (tx) => {
                const shelter = await createShelter(tx);

                await tx.shelter.update({
                    where: { id: shelter.id },
                    data: {
                        latitude: 100,
                        longitude: 2.17,
                    },
                });
            }),
        ).rejects.toThrow(/Shelter_valid_coordinates/);
    });

    it('should reject incomplete activity coordinates', async () => {
        await expect(
            withRollback(async (tx) => {
                const shelter = await createShelter(tx);

                await tx.activity.create({
                    data: {
                        shelterId: shelter.id,
                        title: 'Test Activity',
                        description: 'Integration test',
                        startsAt: new Date('2027-01-20T10:00:00Z'),
                        location: 'Barcelona',
                        latitude: 41.38,
                    },
                });
            }),
        ).rejects.toThrow(/Activity_valid_coordinates/);
    });

    describe('Adopter registration', () => {
        const dto = {
            firstName: 'Test',
            lastName: 'Adopter',
            locality: 'Barcelona',
            acceptTerms: true,
        };

        it('should persist an adopter profile in PostgreSQL', async () => {
            const uid = randomUUID();

            const identity = {
                uid: `test-${uid}`,
                email: `${uid}@example.com`,
            };

            await withRollback(async (tx) => {
                const authService = new AuthService(
                    tx as unknown as PrismaService,
                );

                const profile = await authService.registerAdopter(
                    identity,
                    dto,
                );

                const savedUser = await tx.user.findUnique({
                    where: {
                        firebaseUid: identity.uid,
                    },
                });

                expect(savedUser).toMatchObject({
                    id: profile.id,
                    firebaseUid: identity.uid,
                    email: identity.email,
                    firstName: dto.firstName,
                    lastName: dto.lastName,
                    locality: dto.locality,
                    role: 'ADOPTER',
                });
            });

            const remainingUser = await prisma.user.findUnique({
                where: {
                    firebaseUid: identity.uid,
                },
            });

            expect(remainingUser).toBeNull();
        });

        it('should return the same profile when registration is retried', async () => {
            const uid = randomUUID();

            const identity = {
                uid: `test-${uid}`,
                email: `${uid}@example.com`,
            };

            await withRollback(async (tx) => {
                const authService = new AuthService(
                    tx as unknown as PrismaService,
                );

                const firstRegistration =
                    await authService.registerAdopter(identity, dto);

                const secondRegistration =
                    await authService.registerAdopter(identity, dto);

                expect(secondRegistration.id).toBe(
                    firstRegistration.id,
                );

                const totalUsers = await tx.user.count({
                    where: {
                        firebaseUid: identity.uid,
                    },
                });

                expect(totalUsers).toBe(1);
            });
        });

        it('should reject registration for an existing shelter account', async () => {
            await withRollback(async (tx) => {
                const existingUser = await createUser(tx, 'SHELTER');

                const authService = new AuthService(
                    tx as unknown as PrismaService,
                );

                await expect(
                    authService.registerAdopter(
                        {
                            uid: existingUser.firebaseUid,
                            email: existingUser.email,
                        },
                        dto,
                    ),
                ).rejects.toBeInstanceOf(ConflictException);

                const savedUser = await tx.user.findUnique({
                    where: {
                        id: existingUser.id,
                    },
                });

                expect(savedUser?.role).toBe('SHELTER');
            });
        });
    });
});