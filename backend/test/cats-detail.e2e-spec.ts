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
    VerificationStatus,
} from '../src/generated/prisma/enums.js';

describe('Cat detail (e2e)', () => {
    let app: INestApplication<App>;

    const prismaMock = {
        cat: {
            findFirst: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        },
    };

    const firebaseMock = {
        verifyIdToken: vi.fn(),
    };

    const cloudinaryMock = {
        uploadCatImage: vi.fn(),
        deleteImage: vi.fn(),
    };

    const catId =
        '123e4567-e89b-42d3-a456-426614174000';

    const route = `/cats/${catId}`;

    const catDetail = {
        id: catId,
        name: 'Mimi',
        birthDate: '2026-04-15T00:00:00.000Z',
        isBirthDateEstimated: false,
        sex: 'MALE',
        size: 'MEDIUM',
        weight: 4,
        photoUrl: 'https://example.com/mimi.jpg',
        story: 'Mimi busca una familia.',
        personality: ['AFFECTIONATE', 'CALM'],
        personalityNotes: null,
        activityLevel: 'MEDIUM',
        isNeutered: 'YES',
        isVaccinated: 'YES',
        isDewormed: 'YES',
        hasMicrochip: 'YES',
        hasSpecialNeeds: false,
        healthNotes: null,
        goodWithCats: 'YES',
        goodWithDogs: 'NO',
        goodWithChildren: 'YES',
        status: CatStatus.AVAILABLE,
        intakeDate: '2026-12-10T00:00:00.000Z',
        shelter: {
            id: 'shelter-123',
            name: 'Protectora Patitas de Luna',
            locality: 'Badalona',
        },
    };

    beforeEach(async () => {
        vi.resetAllMocks();

        prismaMock.cat.findFirst
            .mockResolvedValue(catDetail);

        const moduleFixture = await Test.createTestingModule({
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

    it('should allow anonymous visitors to access the cat detail', async () => {
        await request(app.getHttpServer())
            .get(route)
            .expect(200)
            .expect(catDetail);

        expect(firebaseMock.verifyIdToken)
            .not.toHaveBeenCalled();
    });

    it('should query the requested cat from an approved shelter', async () => {
        await request(app.getHttpServer())
            .get(route)
            .expect(200);

        expect(prismaMock.cat.findFirst)
            .toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({
                    where: {
                        id: catId,
                        shelter: {
                            verificationStatus:
                                VerificationStatus.APPROVED,
                        },
                    },
                }),
            );
    });

    it('should request only public shelter information', async () => {
        await request(app.getHttpServer())
            .get(route)
            .expect(200);

        expect(prismaMock.cat.findFirst)
            .toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({
                    select: expect.objectContaining({
                        shelter: {
                            select: {
                                id: true,
                                name: true,
                                locality: true,
                            },
                        },
                    }),
                }),
            );
    });

    it.each([
        CatStatus.IN_PROCESS,
        CatStatus.ADOPTED,
    ])(
        'should return a public cat detail with status %s',
        async (status) => {
            const updatedCat = {
                ...catDetail,
                status,
            };

            prismaMock.cat.findFirst
                .mockResolvedValue(updatedCat);

            await request(app.getHttpServer())
                .get(route)
                .expect(200)
                .expect(updatedCat);
        },
    );

    it('should return 404 when no eligible cat matches the requested ID', async () => {
        prismaMock.cat.findFirst.mockResolvedValue(null);

        await request(app.getHttpServer())
            .get(route)
            .expect(404);
    });

    it('should not modify any cat or image when requesting the detail', async () => {
        await request(app.getHttpServer())
            .get(route)
            .expect(200);

        expect(prismaMock.cat.create)
            .not.toHaveBeenCalled();

        expect(prismaMock.cat.update)
            .not.toHaveBeenCalled();

        expect(prismaMock.cat.delete)
            .not.toHaveBeenCalled();

        expect(cloudinaryMock.uploadCatImage)
            .not.toHaveBeenCalled();

        expect(cloudinaryMock.deleteImage)
            .not.toHaveBeenCalled();
    });

    it('should return 500 when the database query fails', async () => {
        prismaMock.cat.findFirst.mockRejectedValue(
            new Error('Database connection failed'),
        );

        await request(app.getHttpServer())
            .get(route)
            .expect(500);
    });
});