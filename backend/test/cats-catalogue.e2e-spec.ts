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

describe('Cat catalogue (e2e)', () => {
    let app: INestApplication<App>;

    const prismaMock = {
        cat: {
            findMany: vi.fn(),
            create: vi.fn(),
        },
    };

    const firebaseMock = {
        verifyIdToken: vi.fn(),
    };

    const cloudinaryMock = {
        uploadCatImage: vi.fn(),
        deleteImage: vi.fn(),
    };

    const availableCat = {
        id: 'cat-123',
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
        shelter: {
            id: 'shelter-123',
            name: 'Protectora Patitas de Luna',
            locality: 'Badalona',
        },
    };

    beforeEach(async () => {
        vi.resetAllMocks();

        prismaMock.cat.findMany.mockResolvedValue([
            availableCat,
        ]);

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

    it('should allow anonymous visitors to access the catalogue', async () => {
        await request(app.getHttpServer())
            .get('/cats')
            .expect(200)
            .expect([availableCat]);

        expect(firebaseMock.verifyIdToken)
            .not.toHaveBeenCalled();
    });

    it('should query available cats from approved shelters', async () => {
        await request(app.getHttpServer())
            .get('/cats')
            .expect(200);

        expect(prismaMock.cat.findMany)
            .toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({
                    where: {
                        status: CatStatus.AVAILABLE,
                        shelter: {
                            verificationStatus:
                                VerificationStatus.APPROVED,
                        },
                    },
                    orderBy: [
                        { intakeDate: 'asc' },
                        { id: 'asc' },
                    ],
                }),
            );

        expect(prismaMock.cat.create)
            .not.toHaveBeenCalled();

        expect(cloudinaryMock.uploadCatImage)
            .not.toHaveBeenCalled();
    });

    it('should return an empty catalogue when no cats are available', async () => {
        prismaMock.cat.findMany.mockResolvedValue([]);

        await request(app.getHttpServer())
            .get('/cats')
            .expect(200)
            .expect([]);
    });

    it('should return 500 when the database query fails', async () => {
        prismaMock.cat.findMany.mockRejectedValue(
            new Error('Database connection failed'),
        );

        await request(app.getHttpServer())
            .get('/cats')
            .expect(500);
    });
});