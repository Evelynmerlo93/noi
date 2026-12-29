import { Test } from '@nestjs/testing';
import { BadGatewayException } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';

import request from 'supertest';
import type { App } from 'supertest/types.js';

import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { FirebaseService } from '../src/firebase/firebase.service.js';

import {
    CloudinaryService,
    MAX_CAT_IMAGE_SIZE,
} from '../src/cloudinary/cloudinary.service.js';

import {
    Role,
    VerificationStatus,
    CatStatus,
} from '../src/generated/prisma/enums.js';

describe('Cat publication (e2e)', () => {
    let app: INestApplication<App>;

    const prismaMock = {
        user: {
            findUnique: vi.fn(),
        },
        cat: {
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

    const route = '/cats';

    const shelterId =
        '123e4567-e89b-42d3-a456-426614174000';

    const shelterIdentity = {
        uid: 'firebase-shelter-123',
        email: 'shelter@example.com',
        email_verified: true,
    };

    const approvedUser = {
        role: Role.SHELTER,
        shelter: {
            id: shelterId,
            verificationStatus: VerificationStatus.APPROVED,
        },
    };

    const validData = {
        name: 'Luna',
        birthDate: '2024-06-15',
        isBirthDateEstimated: true,
        sex: 'FEMALE',
        size: 'MEDIUM',
        story: 'Luna busca una familia.',
        personality: ['CALM', 'AFFECTIONATE'],
        activityLevel: 'MEDIUM',
        hasSpecialNeeds: false,
        intakeDate: '2026-12-01',
    };

    const uploadedImage = {
        publicId: 'noi/cats/test-cat',
        secureUrl: 'https://res.cloudinary.com/test/image/upload/cat.png',
    };

    const createdCat = {
        id: 'cat-123',
        name: validData.name,
        shelterId,
        photoUrl: uploadedImage.secureUrl,
        status: CatStatus.AVAILABLE,
    };

    const photo = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64',
    );

    function publicationRequest(
        data: unknown = validData,
        image: Buffer = photo,
    ) {
        return request(app.getHttpServer())
            .post(route)
            .set('Authorization', 'Bearer valid-token')
            .field('data', JSON.stringify(data))
            .attach('photo', image, {
                filename: 'cat.png',
                contentType: 'image/png',
            });
    }

    beforeEach(async () => {
        vi.resetAllMocks();

        firebaseMock.verifyIdToken
            .mockResolvedValue(shelterIdentity);

        prismaMock.user.findUnique
            .mockResolvedValue(approvedUser);

        prismaMock.cat.create
            .mockResolvedValue(createdCat);

        cloudinaryMock.uploadCatImage
            .mockResolvedValue(uploadedImage);

        cloudinaryMock.deleteImage
            .mockResolvedValue(undefined);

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

    it('should reject an anonymous publication request', async () => {
        await request(app.getHttpServer())
            .post(route)
            .expect(401);

        expect(cloudinaryMock.uploadCatImage)
            .not.toHaveBeenCalled();
    });

    it('should reject an invalid authentication token', async () => {
        firebaseMock.verifyIdToken.mockRejectedValue(
            new Error('Invalid token'),
        );

        await publicationRequest().expect(401);

        expect(cloudinaryMock.uploadCatImage)
            .not.toHaveBeenCalled();
    });

    it('should reject a shelter with an unverified email', async () => {
        firebaseMock.verifyIdToken.mockResolvedValue({
            ...shelterIdentity,
            email_verified: false,
        });

        await publicationRequest().expect(403);

        expect(cloudinaryMock.uploadCatImage)
            .not.toHaveBeenCalled();
    });

    it.each([
        Role.ADOPTER,
        Role.ADMIN,
    ])(
        'should prevent a %s user from publishing a cat',
        async (role) => {
            prismaMock.user.findUnique.mockResolvedValue({
                role,
            });

            await publicationRequest().expect(403);

            expect(cloudinaryMock.uploadCatImage)
                .not.toHaveBeenCalled();
        },
    );

    it.each([
        VerificationStatus.PENDING,
        VerificationStatus.REJECTED,
    ])(
        'should prevent a shelter with status %s from publishing',
        async (verificationStatus) => {
            prismaMock.user.findUnique.mockResolvedValue({
                role: Role.SHELTER,
                shelter: {
                    id: shelterId,
                    verificationStatus,
                },
            });

            await publicationRequest().expect(403);

            expect(cloudinaryMock.uploadCatImage)
                .not.toHaveBeenCalled();

            expect(prismaMock.cat.create)
                .not.toHaveBeenCalled();
        },
    );

    it('should reject a user without a database profile', async () => {
        prismaMock.user.findUnique.mockResolvedValue(null);

        await publicationRequest().expect(403);
    });

    it('should reject a shelter user without a shelter profile', async () => {
        prismaMock.user.findUnique.mockResolvedValue({
            role: Role.SHELTER,
            shelter: null,
        });

        await publicationRequest().expect(403);
    });

    it('should allow an approved shelter to publish a cat', async () => {
        await publicationRequest()
            .expect(201)
            .expect(createdCat);

        expect(prismaMock.user.findUnique)
            .toHaveBeenCalledWith(
                expect.objectContaining({
                    where: {
                        firebaseUid: shelterIdentity.uid,
                    },
                }),
            );

        expect(cloudinaryMock.uploadCatImage)
            .toHaveBeenCalledExactlyOnceWith(photo);

        expect(prismaMock.cat.create)
            .toHaveBeenCalledWith({
                data: expect.objectContaining({
                    shelterId,
                    name: validData.name,
                    status: CatStatus.AVAILABLE,
                    photoUrl: uploadedImage.secureUrl,
                    adoptedAt: null,
                }),
            });
    });

    it('should reject publication without a photo', async () => {
        await request(app.getHttpServer())
            .post(route)
            .set('Authorization', 'Bearer valid-token')
            .field('data', JSON.stringify(validData))
            .expect(400);

        expect(cloudinaryMock.uploadCatImage)
            .not.toHaveBeenCalled();
    });

    it('should reject a fake image with an image extension', async () => {
        const invalidImage = Buffer.from(
            'This is not a real image',
        );

        await publicationRequest(validData, invalidImage)
            .expect(400);

        expect(cloudinaryMock.uploadCatImage)
            .not.toHaveBeenCalled();
    });

    it('should reject an oversized image', async () => {
        const oversizedImage = Buffer.alloc(
            MAX_CAT_IMAGE_SIZE + 2,
        );

        await publicationRequest(validData, oversizedImage)
            .expect(413);

        expect(cloudinaryMock.uploadCatImage)
            .not.toHaveBeenCalled();
    });

    it('should reject publication without cat data', async () => {
        await request(app.getHttpServer())
            .post(route)
            .set('Authorization', 'Bearer valid-token')
            .attach('photo', photo, {
                filename: 'cat.png',
                contentType: 'image/png',
            })
            .expect(400);
    });

    it('should reject malformed JSON', async () => {
        await request(app.getHttpServer())
            .post(route)
            .set('Authorization', 'Bearer valid-token')
            .field('data', '{invalid-json')
            .attach('photo', photo, {
                filename: 'cat.png',
                contentType: 'image/png',
            })
            .expect(400);
    });

    it.each([
        null,
        [],
        'invalid-data',
        123,
    ])(
        'should reject publication data that is not an object',
        async (data) => {
            await publicationRequest(data).expect(400);
        },
    );

    it.each([
        { name: '' },
        { story: '   ' },
        { sex: 'INVALID' },
        { weight: -5 },
        { personality: ['INVALID'] },
        { hasSpecialNeeds: 'false' },
        { birthDate: 'invalid-date' },
        { shelterId: 'another-shelter' },
        { status: 'ADOPTED' },
        { photoUrl: 'https://example.com/image.jpg' },
    ])(
        'should reject invalid publication fields: %j',
        async (invalidData) => {
            await publicationRequest({
                ...validData,
                ...invalidData,
            }).expect(400);

            expect(cloudinaryMock.uploadCatImage)
                .not.toHaveBeenCalled();

            expect(prismaMock.cat.create)
                .not.toHaveBeenCalled();
        },
    );

    it('should reject an intake date before the birth date', async () => {
        await publicationRequest({
            ...validData,
            intakeDate: '2024-06-01',
        }).expect(400);

        expect(cloudinaryMock.uploadCatImage)
            .not.toHaveBeenCalled();
    });

    it('should return an error when the photo upload fails', async () => {
        cloudinaryMock.uploadCatImage.mockRejectedValue(
            new BadGatewayException('Unable to upload the image'),
        );

        await publicationRequest().expect(502);

        expect(prismaMock.cat.create)
            .not.toHaveBeenCalled();
    });

    it('should remove the image when cat creation fails', async () => {
        prismaMock.cat.create.mockRejectedValue(
            new Error('Database connection failed'),
        );

        await publicationRequest().expect(500);

        expect(cloudinaryMock.deleteImage)
            .toHaveBeenCalledExactlyOnceWith(
                uploadedImage.publicId,
            );
    });
});