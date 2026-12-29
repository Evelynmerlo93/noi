import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';

import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { FirebaseService } from '../src/firebase/firebase.service.js';
import {
    Role,
    VerificationStatus,
} from '../src/generated/prisma/enums.js';

describe('Shelter verification (e2e)', () => {
    let app: INestApplication<App>;

    const prismaMock = {
        user: {
            findUnique: vi.fn(),
        },
        shelter: {
            findMany: vi.fn(),
            findUnique: vi.fn(),
            update: vi.fn(),
        },
    };

    const firebaseMock = {
        verifyIdToken: vi.fn(),
    };

    const shelterId =
        '123e4567-e89b-42d3-a456-426614174000';

    const pendingRoute = '/admin/shelters/pending';

    const verificationRoute =
        `/admin/shelters/${shelterId}/verification`;

    const pendingShelter = {
        id: shelterId,
        name: 'Protectora Patitas de Luna',
        verificationStatus: VerificationStatus.PENDING,
        rejectionReason: null,
    };

    const approvedShelter = {
        ...pendingShelter,
        verificationStatus: VerificationStatus.APPROVED,
    };

    const adminIdentity = {
        uid: 'firebase-admin-123',
        email: 'admin@example.com',
        email_verified: true,
    };

    beforeEach(async () => {
        vi.resetAllMocks();

        firebaseMock.verifyIdToken.mockResolvedValue(
            adminIdentity,
        );

        prismaMock.user.findUnique.mockResolvedValue({
            role: Role.ADMIN,
        });

        prismaMock.shelter.findMany.mockResolvedValue([
            pendingShelter,
        ]);

        prismaMock.shelter.update.mockResolvedValue(
            approvedShelter,
        );

        const moduleFixture = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(PrismaService)
            .useValue(prismaMock)
            .overrideProvider(FirebaseService)
            .useValue(firebaseMock)
            .compile();

        app = moduleFixture.createNestApplication();

        await app.init();
    });

    afterEach(async () => {
        await app?.close();
    });

    it('should reject an anonymous user requesting pending shelters', async () => {
        await request(app.getHttpServer())
            .get(pendingRoute)
            .expect(401);

        expect(
            prismaMock.shelter.findMany,
        ).not.toHaveBeenCalled();
    });

    it('should reject an anonymous verification request', async () => {
        await request(app.getHttpServer())
            .patch(verificationRoute)
            .send({
                verificationStatus: VerificationStatus.APPROVED,
            })
            .expect(401);

        expect(
            prismaMock.shelter.update,
        ).not.toHaveBeenCalled();
    });

    it('should reject an invalid authentication token', async () => {
        firebaseMock.verifyIdToken.mockRejectedValue(
            new Error('Invalid token'),
        );

        await request(app.getHttpServer())
            .get(pendingRoute)
            .set('Authorization', 'Bearer invalid-token')
            .expect(401);
    });

    it('should reject an administrator with an unverified email', async () => {
        firebaseMock.verifyIdToken.mockResolvedValue({
            ...adminIdentity,
            email_verified: false,
        });

        await request(app.getHttpServer())
            .get(pendingRoute)
            .set('Authorization', 'Bearer valid-token')
            .expect(403);

        expect(
            prismaMock.shelter.findMany,
        ).not.toHaveBeenCalled();
    });

    it.each([
        Role.ADOPTER,
        Role.SHELTER,
    ])(
        'should prevent a %s user from listing pending shelters',
        async (role) => {
            prismaMock.user.findUnique.mockResolvedValue({
                role,
            });

            await request(app.getHttpServer())
                .get(pendingRoute)
                .set('Authorization', 'Bearer valid-token')
                .expect(403);

            expect(
                prismaMock.shelter.findMany,
            ).not.toHaveBeenCalled();
        },
    );

    it.each([
        Role.ADOPTER,
        Role.SHELTER,
    ])(
        'should prevent a %s user from approving shelters',
        async (role) => {
            prismaMock.user.findUnique.mockResolvedValue({
                role,
            });

            await request(app.getHttpServer())
                .patch(verificationRoute)
                .set('Authorization', 'Bearer valid-token')
                .send({
                    verificationStatus: VerificationStatus.APPROVED,
                })
                .expect(403);

            expect(
                prismaMock.shelter.update,
            ).not.toHaveBeenCalled();
        },
    );

    it('should reject a Firebase user without a database profile', async () => {
        prismaMock.user.findUnique.mockResolvedValue(null);

        await request(app.getHttpServer())
            .get(pendingRoute)
            .set('Authorization', 'Bearer valid-token')
            .expect(403);
    });

    it('should return pending shelters to an administrator', async () => {
        await request(app.getHttpServer())
            .get(pendingRoute)
            .set('Authorization', 'Bearer valid-token')
            .expect(200)
            .expect([pendingShelter]);
    });

    it('should allow an administrator to approve a shelter', async () => {
        await request(app.getHttpServer())
            .patch(verificationRoute)
            .set('Authorization', 'Bearer valid-token')
            .send({
                verificationStatus: VerificationStatus.APPROVED,
            })
            .expect(200)
            .expect(approvedShelter);

        expect(
            prismaMock.shelter.update,
        ).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({
                where: {
                    id: shelterId,
                    verificationStatus: VerificationStatus.PENDING,
                },
                data: {
                    verificationStatus: VerificationStatus.APPROVED,
                    rejectionReason: null,
                },
            }),
        );
    });

    it('should allow an administrator to reject a shelter with a reason', async () => {
        const rejectionReason =
            'Registration documents are incomplete';

        const rejectedShelter = {
            ...pendingShelter,
            verificationStatus: VerificationStatus.REJECTED,
            rejectionReason,
        };

        prismaMock.shelter.update.mockResolvedValue(
            rejectedShelter,
        );

        await request(app.getHttpServer())
            .patch(verificationRoute)
            .set('Authorization', 'Bearer valid-token')
            .send({
                verificationStatus: VerificationStatus.REJECTED,
                rejectionReason: `  ${rejectionReason}  `,
            })
            .expect(200)
            .expect(rejectedShelter);

        expect(
            prismaMock.shelter.update,
        ).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({
                data: {
                    verificationStatus: VerificationStatus.REJECTED,
                    rejectionReason,
                },
            }),
        );
    });

    it.each([
        {},
        { verificationStatus: 'INVALID' },
        { verificationStatus: 'PENDING' },
        { verificationStatus: 'REJECTED' },
        {
            verificationStatus: 'REJECTED',
            rejectionReason: '   ',
        },
        {
            verificationStatus: 'REJECTED',
            rejectionReason: 123,
        },
        {
            verificationStatus: 'REJECTED',
            rejectionReason: 'a'.repeat(501),
        },
        {
            verificationStatus: 'APPROVED',
            rejectionReason: 'Unexpected reason',
        },
        {
            verificationStatus: 'APPROVED',
            role: 'ADMIN',
        },
    ])(
        'should reject invalid verification data',
        async (body) => {
            await request(app.getHttpServer())
                .patch(verificationRoute)
                .set('Authorization', 'Bearer valid-token')
                .send(body)
                .expect(400);

            expect(
                prismaMock.shelter.update,
            ).not.toHaveBeenCalled();
        },
    );

    it('should reject an invalid shelter identifier', async () => {
        await request(app.getHttpServer())
            .patch('/admin/shelters/invalid-id/verification')
            .set('Authorization', 'Bearer valid-token')
            .send({
                verificationStatus: VerificationStatus.APPROVED,
            })
            .expect(400);

        expect(
            prismaMock.shelter.update,
        ).not.toHaveBeenCalled();
    });
});