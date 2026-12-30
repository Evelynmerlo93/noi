import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';

import request from 'supertest';
import type { App } from 'supertest/types.js';

import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { FirebaseService } from '../src/firebase/firebase.service.js';
import { CloudinaryService } from '../src/cloudinary/cloudinary.service.js';

import {
    CatStatus,
    Role,
    VerificationStatus,
} from '../src/generated/prisma/enums.js';

describe('Favorites (e2e)', () => {
    let app: INestApplication<App>;

    const catId = 'd0100d44-cecb-44e7-adac-0e8c27613740';

    const userId = 'adopter-123';
    const firebaseUid = 'firebase-adopter-123';

    const token = 'valid-adopter-token';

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

    const firebaseMock = {
        verifyIdToken: vi.fn(),
    };

    const cloudinaryMock = {
        uploadCatImage: vi.fn(),
        deleteImage: vi.fn(),
    };

    const adopter = {
        id: userId,
        role: Role.ADOPTER,
    };

    const identity = {
        uid: firebaseUid,
        email: 'adopter@example.com',
        email_verified: true,
    };

    const favorite = {
        catId,
        createdAt: '2026-12-30T00:00:00.000Z',
        cat: {
            id: catId,
            name: 'Mimi',
            birthDate: '2026-04-15T00:00:00.000Z',
            isBirthDateEstimated: false,
            sex: 'MALE',
            size: 'MEDIUM',
            photoUrl: 'https://example.com/mimi.jpg',
            personality: ['AFFECTIONATE', 'CALM'],
            activityLevel: 'MEDIUM',
            hasSpecialNeeds: false,
            intakeDate: '2026-12-10T00:00:00.000Z',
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

        firebaseMock.verifyIdToken
            .mockResolvedValue(identity);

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

        const moduleFixture =
            await Test.createTestingModule({
                imports: [AppModule],
            })
                .overrideProvider(PrismaService)
                .useValue(prismaMock)
                .overrideProvider(FirebaseService)
                .useValue(firebaseMock)
                .overrideProvider(CloudinaryService)
                .useValue(cloudinaryMock)
                .compile();

        app = moduleFixture.createNestApplication();

        await app.init();
    });

    afterEach(async () => {
        await app?.close();
    });

    describe('GET /favorites', () => {
        it('should return the authenticated adopter favorites', async () => {
            await request(app.getHttpServer())
                .get('/favorites')
                .set('Authorization', `Bearer ${token}`)
                .expect(200)
                .expect([favorite]);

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

        it('should return an empty array when no favorites exist', async () => {
            prismaMock.favorite.findMany
                .mockResolvedValue([]);

            await request(app.getHttpServer())
                .get('/favorites')
                .set('Authorization', `Bearer ${token}`)
                .expect(200)
                .expect([]);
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

                await request(app.getHttpServer())
                    .get('/favorites')
                    .set(
                        'Authorization',
                        `Bearer ${token}`,
                    )
                    .expect(200)
                    .expect([savedFavorite]);

                expect(prismaMock.favorite.deleteMany)
                    .not.toHaveBeenCalled();
            },
        );

        it('should return 500 when the database query fails', async () => {
            prismaMock.favorite.findMany
                .mockRejectedValue(
                    new Error('Database connection failed'),
                );

            await request(app.getHttpServer())
                .get('/favorites')
                .set('Authorization', `Bearer ${token}`)
                .expect(500);
        });
    });

    describe('PUT /favorites/:catId', () => {
        it('should allow an adopter to add a favorite', async () => {
            await request(app.getHttpServer())
                .put(`/favorites/${catId}`)
                .set('Authorization', `Bearer ${token}`)
                .expect(200)
                .expect({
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

        it('should handle repeated favorite requests successfully', async () => {
            prismaMock.favorite.createMany
                .mockResolvedValueOnce({ count: 1 })
                .mockResolvedValueOnce({ count: 0 });

            for (let attempt = 0; attempt < 2; attempt++) {
                await request(app.getHttpServer())
                    .put(`/favorites/${catId}`)
                    .set(
                        'Authorization',
                        `Bearer ${token}`,
                    )
                    .expect(200)
                    .expect({
                        catId,
                        isFavorite: true,
                    });
            }

            expect(prismaMock.favorite.createMany)
                .toHaveBeenCalledTimes(2);

            expect(prismaMock.favorite.createMany)
                .toHaveBeenCalledWith(
                    expect.objectContaining({
                        skipDuplicates: true,
                    }),
                );
        });

        it('should associate favorites with the authenticated user instead of a supplied user ID', async () => {
            await request(app.getHttpServer())
                .put(`/favorites/${catId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({
                    userId: 'another-adopter',
                })
                .expect(200);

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

        it('should query cats from approved shelters', async () => {
            await request(app.getHttpServer())
                .put(`/favorites/${catId}`)
                .set('Authorization', `Bearer ${token}`)
                .expect(200);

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

        it('should return 404 when no eligible cat exists', async () => {
            prismaMock.cat.findFirst
                .mockResolvedValue(null);

            await request(app.getHttpServer())
                .put(`/favorites/${catId}`)
                .set('Authorization', `Bearer ${token}`)
                .expect(404);

            expect(prismaMock.favorite.createMany)
                .not.toHaveBeenCalled();
        });

        it('should reject an invalid cat identifier', async () => {
            await request(app.getHttpServer())
                .put('/favorites/invalid-id')
                .set('Authorization', `Bearer ${token}`)
                .expect(400);

            expect(prismaMock.favorite.createMany)
                .not.toHaveBeenCalled();
        });

        it('should return 500 when favorite creation fails', async () => {
            prismaMock.favorite.createMany
                .mockRejectedValue(
                    new Error('Unable to save favorite'),
                );

            await request(app.getHttpServer())
                .put(`/favorites/${catId}`)
                .set('Authorization', `Bearer ${token}`)
                .expect(500);
        });
    });

    describe('DELETE /favorites/:catId', () => {
        it('should remove only the authenticated adopter favorite', async () => {
            await request(app.getHttpServer())
                .delete(`/favorites/${catId}`)
                .set('Authorization', `Bearer ${token}`)
                .expect(204);

            expect(prismaMock.favorite.deleteMany)
                .toHaveBeenCalledExactlyOnceWith({
                    where: {
                        userId,
                        catId,
                    },
                });
        });

        it('should return 204 when the favorite does not exist', async () => {
            prismaMock.favorite.deleteMany
                .mockResolvedValue({ count: 0 });

            await request(app.getHttpServer())
                .delete(`/favorites/${catId}`)
                .set('Authorization', `Bearer ${token}`)
                .expect(204);
        });

        it('should reject an invalid cat identifier', async () => {
            await request(app.getHttpServer())
                .delete('/favorites/invalid-id')
                .set('Authorization', `Bearer ${token}`)
                .expect(400);

            expect(prismaMock.favorite.deleteMany)
                .not.toHaveBeenCalled();
        });

        it('should return 500 when favorite deletion fails', async () => {
            prismaMock.favorite.deleteMany
                .mockRejectedValue(
                    new Error('Unable to remove favorite'),
                );

            await request(app.getHttpServer())
                .delete(`/favorites/${catId}`)
                .set('Authorization', `Bearer ${token}`)
                .expect(500);
        });
    });

    describe('Authorization', () => {
        it.each([
            'get',
            'put',
            'delete',
        ] as const)(
            'should reject anonymous %s requests',
            async (method) => {
                const url = method === 'get'
                    ? '/favorites'
                    : `/favorites/${catId}`;

                await request(app.getHttpServer())
                    [method](url)
                    .expect(401);

                expect(prismaMock.favorite.findMany)
                    .not.toHaveBeenCalled();

                expect(prismaMock.favorite.createMany)
                    .not.toHaveBeenCalled();

                expect(prismaMock.favorite.deleteMany)
                    .not.toHaveBeenCalled();
            },
        );

        it('should reject invalid authentication tokens', async () => {
            firebaseMock.verifyIdToken
                .mockRejectedValue(
                    new Error('Invalid token'),
                );

            await request(app.getHttpServer())
                .get('/favorites')
                .set(
                    'Authorization',
                    'Bearer invalid-token',
                )
                .expect(401);

            expect(prismaMock.favorite.findMany)
                .not.toHaveBeenCalled();
        });

        it('should reject users without a verified email', async () => {
            firebaseMock.verifyIdToken
                .mockResolvedValue({
                    ...identity,
                    email_verified: false,
                });

            await request(app.getHttpServer())
                .get('/favorites')
                .set('Authorization', `Bearer ${token}`)
                .expect(403);

            expect(prismaMock.favorite.findMany)
                .not.toHaveBeenCalled();
        });

        it('should reject unregistered Firebase users', async () => {
            prismaMock.user.findUnique
                .mockResolvedValue(null);

            await request(app.getHttpServer())
                .get('/favorites')
                .set('Authorization', `Bearer ${token}`)
                .expect(403);

            expect(prismaMock.favorite.findMany)
                .not.toHaveBeenCalled();
        });

        it.each([
            Role.SHELTER,
            Role.ADMIN,
        ])(
            'should reject favorites access for role %s',
            async (role) => {
                prismaMock.user.findUnique
                    .mockResolvedValue({
                        id: userId,
                        role,
                    });

                await request(app.getHttpServer())
                    .get('/favorites')
                    .set(
                        'Authorization',
                        `Bearer ${token}`,
                    )
                    .expect(403);

                await request(app.getHttpServer())
                    .put(`/favorites/${catId}`)
                    .set(
                        'Authorization',
                        `Bearer ${token}`,
                    )
                    .expect(403);

                await request(app.getHttpServer())
                    .delete(`/favorites/${catId}`)
                    .set(
                        'Authorization',
                        `Bearer ${token}`,
                    )
                    .expect(403);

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