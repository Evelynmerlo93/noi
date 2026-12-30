import { Test } from '@nestjs/testing';

import {
    ForbiddenException,
    NotFoundException,
} from '@nestjs/common';

import { FavoritesService } from './favorites.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

import {
    CatStatus,
    Role,
    VerificationStatus,
} from '../generated/prisma/enums.js';

describe('FavoritesService', () => {
    let service: FavoritesService;

    const firebaseUid = 'firebase-adopter-123';
    const userId = 'user-123';
    const catId = 'cat-123';

    const prismaMock = {
        user: {
            findUnique: vi.fn(),
        },
        cat: {
            findFirst: vi.fn(),
        },
        favorite: {
            findMany: vi.fn(),
            createMany: vi.fn(),
            deleteMany: vi.fn(),
        },
    };

    const adopter = {
        id: userId,
        role: Role.ADOPTER,
    };

    const favorite = {
        catId,
        createdAt: new Date('2026-12-30'),
        cat: {
            id: catId,
            name: 'Mimi',
            birthDate: new Date('2026-04-15'),
            isBirthDateEstimated: false,
            sex: 'MALE',
            size: 'MEDIUM',
            photoUrl: 'https://example.com/mimi.jpg',
            personality: ['AFFECTIONATE', 'CALM'],
            activityLevel: 'MEDIUM',
            hasSpecialNeeds: false,
            intakeDate: new Date('2026-12-10'),
            status: CatStatus.AVAILABLE,
            shelter: {
                id: 'shelter-123',
                name: 'Protectora Patitas de Luna',
                locality: 'Badalona',
            },
        },
    };

    beforeEach(async () => {
        vi.resetAllMocks();

        prismaMock.user.findUnique
            .mockResolvedValue(adopter);

        prismaMock.cat.findFirst
            .mockResolvedValue({ id: catId });

        prismaMock.favorite.findMany
            .mockResolvedValue([favorite]);

        prismaMock.favorite.createMany
            .mockResolvedValue({ count: 1 });

        prismaMock.favorite.deleteMany
            .mockResolvedValue({ count: 1 });

        const module = await Test.createTestingModule({
            providers: [
                FavoritesService,
                {
                    provide: PrismaService,
                    useValue: prismaMock,
                },
            ],
        }).compile();

        service = module.get(FavoritesService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('findAll', () => {
        it('should return the adopter favorites', async () => {
            const result = await service.findAll(firebaseUid);

            expect(result).toEqual([favorite]);
        });

        it('should identify the adopter using Firebase UID', async () => {
            await service.findAll(firebaseUid);

            expect(prismaMock.user.findUnique)
                .toHaveBeenCalledExactlyOnceWith({
                    where: {
                        firebaseUid,
                    },
                    select: {
                        id: true,
                        role: true,
                    },
                });
        });

        it('should query only the favorites belonging to the authenticated adopter', async () => {
            await service.findAll(firebaseUid);

            expect(prismaMock.favorite.findMany)
                .toHaveBeenCalledExactlyOnceWith(
                    expect.objectContaining({
                        where: {
                            userId,
                            cat: {
                                shelter: {
                                    verificationStatus:
                                        VerificationStatus.APPROVED,
                                },
                            },
                        },
                    }),
                );
        });

        it('should request only public cat and shelter information', async () => {
            await service.findAll(firebaseUid);

            const query =
                prismaMock.favorite.findMany.mock.calls[0][0];

            expect(query.select.cat.select.status)
                .toBe(true);

            expect(query.select.cat.select.shelter.select)
                .toEqual({
                    id: true,
                    name: true,
                    locality: true,
                });

            expect(query.select.user).toBeUndefined();
        });

        it('should order favorites by creation date descending', async () => {
            await service.findAll(firebaseUid);

            expect(prismaMock.favorite.findMany)
                .toHaveBeenCalledWith(
                    expect.objectContaining({
                        orderBy: [
                            { createdAt: 'desc' },
                            { id: 'desc' },
                        ],
                    }),
                );
        });

        it('should return an empty array when the adopter has no favorites', async () => {
            prismaMock.favorite.findMany
                .mockResolvedValue([]);

            const result = await service.findAll(firebaseUid);

            expect(result).toEqual([]);
        });

        it.each([
            CatStatus.IN_PROCESS,
            CatStatus.ADOPTED,
        ])(
            'should preserve favorites with status %s',
            async (status) => {
                const savedFavorite = {
                    ...favorite,
                    cat: {
                        ...favorite.cat,
                        status,
                    },
                };

                prismaMock.favorite.findMany
                    .mockResolvedValue([savedFavorite]);

                const result =
                    await service.findAll(firebaseUid);

                expect(result).toEqual([savedFavorite]);

                const query =
                    prismaMock.favorite.findMany.mock.calls[0][0];

                expect(query.where.cat)
                    .not.toHaveProperty('status');

                expect(prismaMock.favorite.deleteMany)
                    .not.toHaveBeenCalled();
            },
        );

        it('should propagate unexpected database errors', async () => {
            const error = new Error(
                'Database connection failed',
            );

            prismaMock.favorite.findMany
                .mockRejectedValue(error);

            await expect(service.findAll(firebaseUid))
                .rejects.toBe(error);
        });
    });

    describe('add', () => {
        it('should add a cat to the adopter favorites', async () => {
            const result = await service.add(
                firebaseUid,
                catId,
            );

            expect(result).toEqual({
                catId,
                isFavorite: true,
            });

            expect(prismaMock.favorite.createMany)
                .toHaveBeenCalledExactlyOnceWith({
                    data: [
                        {
                            userId,
                            catId,
                        },
                    ],
                    skipDuplicates: true,
                });
        });

        it('should check that the cat belongs to an approved shelter', async () => {
            await service.add(firebaseUid, catId);

            expect(prismaMock.cat.findFirst)
                .toHaveBeenCalledExactlyOnceWith({
                    where: {
                        id: catId,
                        shelter: {
                            verificationStatus:
                                VerificationStatus.APPROVED,
                        },
                    },
                    select: {
                        id: true,
                    },
                });
        });

        it('should handle an existing favorite without creating a duplicate', async () => {
            prismaMock.favorite.createMany
                .mockResolvedValue({ count: 0 });

            const result = await service.add(
                firebaseUid,
                catId,
            );

            expect(result).toEqual({
                catId,
                isFavorite: true,
            });

            expect(prismaMock.favorite.createMany)
                .toHaveBeenCalledWith(
                    expect.objectContaining({
                        skipDuplicates: true,
                    }),
                );
        });

        it('should return not found when no eligible cat exists', async () => {
            prismaMock.cat.findFirst
                .mockResolvedValue(null);

            await expect(
                service.add(firebaseUid, catId),
            ).rejects.toBeInstanceOf(NotFoundException);

            expect(prismaMock.favorite.createMany)
                .not.toHaveBeenCalled();
        });

        it('should associate the same cat independently with different adopters', async () => {
            prismaMock.user.findUnique
                .mockResolvedValueOnce({
                    id: 'user-1',
                    role: Role.ADOPTER,
                })
                .mockResolvedValueOnce({
                    id: 'user-2',
                    role: Role.ADOPTER,
                });

            await service.add('firebase-user-1', catId);
            await service.add('firebase-user-2', catId);

            expect(prismaMock.favorite.createMany)
                .toHaveBeenNthCalledWith(1, {
                    data: [
                        {
                            userId: 'user-1',
                            catId,
                        },
                    ],
                    skipDuplicates: true,
                });

            expect(prismaMock.favorite.createMany)
                .toHaveBeenNthCalledWith(2, {
                    data: [
                        {
                            userId: 'user-2',
                            catId,
                        },
                    ],
                    skipDuplicates: true,
                });
        });

        it('should allow a removed favorite to be added again', async () => {
            await service.add(firebaseUid, catId);

            await service.remove(firebaseUid, catId);

            const result = await service.add(
                firebaseUid,
                catId,
            );

            expect(prismaMock.favorite.createMany)
                .toHaveBeenCalledTimes(2);

            expect(prismaMock.favorite.deleteMany)
                .toHaveBeenCalledTimes(1);

            expect(result).toEqual({
                catId,
                isFavorite: true,
            });
        });

        it('should propagate favorite creation errors', async () => {
            const error = new Error(
                'Unable to save favorite',
            );

            prismaMock.favorite.createMany
                .mockRejectedValue(error);

            await expect(
                service.add(firebaseUid, catId),
            ).rejects.toBe(error);
        });
    });

    describe('remove', () => {
        it('should remove only the authenticated adopter favorite', async () => {
            await service.remove(firebaseUid, catId);

            expect(prismaMock.favorite.deleteMany)
                .toHaveBeenCalledExactlyOnceWith({
                    where: {
                        userId,
                        catId,
                    },
                });
        });

        it('should succeed when the favorite does not exist', async () => {
            prismaMock.favorite.deleteMany
                .mockResolvedValue({ count: 0 });

            await expect(
                service.remove(firebaseUid, catId),
            ).resolves.toBeUndefined();
        });

        it('should propagate favorite deletion errors', async () => {
            const error = new Error(
                'Unable to remove favorite',
            );

            prismaMock.favorite.deleteMany
                .mockRejectedValue(error);

            await expect(
                service.remove(firebaseUid, catId),
            ).rejects.toBe(error);
        });
    });

    describe('Permissions', () => {
        it('should reject an unregistered Firebase user', async () => {
            prismaMock.user.findUnique
                .mockResolvedValue(null);

            await expect(
                service.findAll(firebaseUid),
            ).rejects.toBeInstanceOf(ForbiddenException);

            expect(prismaMock.favorite.findMany)
                .not.toHaveBeenCalled();
        });

        it.each([
            Role.SHELTER,
            Role.ADMIN,
        ])(
            'should reject users with role %s',
            async (role) => {
                prismaMock.user.findUnique
                    .mockResolvedValue({
                        id: userId,
                        role,
                    });

                await expect(
                    service.findAll(firebaseUid),
                ).rejects.toBeInstanceOf(ForbiddenException);

                await expect(
                    service.add(firebaseUid, catId),
                ).rejects.toBeInstanceOf(ForbiddenException);

                await expect(
                    service.remove(firebaseUid, catId),
                ).rejects.toBeInstanceOf(ForbiddenException);

                expect(prismaMock.favorite.findMany)
                    .not.toHaveBeenCalled();

                expect(prismaMock.favorite.createMany)
                    .not.toHaveBeenCalled();

                expect(prismaMock.favorite.deleteMany)
                    .not.toHaveBeenCalled();
            },
        );
    });
});