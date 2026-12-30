import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';

import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { FirebaseService } from '../src/firebase/firebase.service.js';

describe('Application (e2e)', () => {
  let app: INestApplication<App>;

  const prismaMock = {
    $queryRaw: vi.fn(),
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };

  const firebaseMock = {
    verifyIdToken: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const moduleFixture: TestingModule =
      await Test.createTestingModule({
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

  describe('Application and health', () => {
    it('/ (GET)', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect('Hello World!');
    });

    it('should return 200 when the server is available', async () => {
      await request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect({
          status: 'ok',
        });

      expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
    });

    it('should return 200 when the database is available', async () => {
      prismaMock.$queryRaw.mockResolvedValue([{ result: 1 }]);

      await request(app.getHttpServer())
        .get('/health/ready')
        .expect(200)
        .expect({
          status: 'ok',
          database: 'up',
        });

      expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
    });

    it('should return 503 when the database is unavailable', async () => {
      prismaMock.$queryRaw.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await request(app.getHttpServer())
        .get('/health/ready')
        .expect(503)
        .expect({
          status: 'error',
          database: 'down',
        });
    });
  });

  describe('Authentication (GET /auth/me)', () => {
    it('should return 401 when the authorization header is missing', async () => {
      await request(app.getHttpServer())
        .get('/auth/me')
        .expect(401);

      expect(firebaseMock.verifyIdToken).not.toHaveBeenCalled();
    });

    it('should return 401 when the authorization header is malformed', async () => {
      await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Basic invalid-token')
        .expect(401);

      expect(firebaseMock.verifyIdToken).not.toHaveBeenCalled();
    });

    it('should return 401 when the token is invalid', async () => {
      firebaseMock.verifyIdToken.mockRejectedValue(
        new Error('Invalid ID token'),
      );

      await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(firebaseMock.verifyIdToken).toHaveBeenCalledExactlyOnceWith(
        'invalid-token',
      );
    });

    it('should return 200 when the token is valid', async () => {
      firebaseMock.verifyIdToken.mockResolvedValue({
        uid: 'user-123',
        email: 'adopter@example.com',
        email_verified: true,
      });

      await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Bearer valid-token')
        .expect(200)
        .expect({
          uid: 'user-123',
          email: 'adopter@example.com',
          emailVerified: true,
        });

      expect(firebaseMock.verifyIdToken).toHaveBeenCalledExactlyOnceWith(
        'valid-token',
      );
    });

    it('should return 200 for an authenticated user with an unverified email', async () => {
      firebaseMock.verifyIdToken.mockResolvedValue({
        uid: 'user-456',
        email: 'unverified@example.com',
        email_verified: false,
      });

      await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Bearer unverified-token')
        .expect(200)
        .expect({
          uid: 'user-456',
          email: 'unverified@example.com',
          emailVerified: false,
        });

      expect(firebaseMock.verifyIdToken).toHaveBeenCalledExactlyOnceWith(
        'unverified-token',
      );
    });
  });

  describe('Registration (POST /auth/register/adopter)', () => {
    const validData = {
      firstName: 'Test',
      lastName: 'Adopter',
      locality: 'Barcelona',
      acceptTerms: true,
    };

    const profile = {
      id: 'database-user-123',
      firstName: 'Test',
      lastName: 'Adopter',
      email: 'adopter@example.com',
      locality: 'Barcelona',
      role: 'ADOPTER',
      createdAt: '2026-12-23T12:00:00.000Z',
      updatedAt: '2026-12-23T12:00:00.000Z',
    };

    beforeEach(() => {
      firebaseMock.verifyIdToken.mockResolvedValue({
        uid: 'firebase-user-123',
        email: 'adopter@example.com',
        email_verified: false,
      });

      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue(profile);
    });

    it('should return 200 and create an adopter profile', async () => {
      await request(app.getHttpServer())
        .post('/auth/register/adopter')
        .set('Authorization', 'Bearer valid-token')
        .send(validData)
        .expect(200)
        .expect(profile);

      expect(prismaMock.user.create).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          data: {
            firebaseUid: 'firebase-user-123',
            firstName: 'Test',
            lastName: 'Adopter',
            email: 'adopter@example.com',
            locality: 'Barcelona',
            role: 'ADOPTER',
            termsAcceptedAt: expect.any(Date),
            termsVersion: '1.0',
          },
        }),
      );
    });

    it('should reject registration without a token', async () => {
      await request(app.getHttpServer())
        .post('/auth/register/adopter')
        .send(validData)
        .expect(401);

      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it('should reject registration with an invalid token', async () => {
      firebaseMock.verifyIdToken.mockRejectedValue(
        new Error('Invalid token'),
      );

      await request(app.getHttpServer())
        .post('/auth/register/adopter')
        .set('Authorization', 'Bearer invalid-token')
        .send(validData)
        .expect(401);

      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it.each([
      { firstName: '' },
      { lastName: '   ' },
      { locality: 123 },
      { firstName: undefined },
      { acceptTerms: false },
      { role: 'ADMIN' },
      { firebaseUid: 'another-user' },
      { email: 'another@example.com' },
      { password: 'unexpected-password' },
      { termsAcceptedAt: '2020-01-01T00:00:00.000Z' },
      { termsVersion: '0.1' },
    ])(
      'should reject invalid registration data: %j',
      async (invalidData) => {
        await request(app.getHttpServer())
          .post('/auth/register/adopter')
          .set('Authorization', 'Bearer valid-token')
          .send({
            ...validData,
            ...invalidData,
          })
          .expect(400);

        expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
        expect(prismaMock.user.create).not.toHaveBeenCalled();
      },
    );

    it('should return the existing profile on registration retry', async () => {
      prismaMock.user.findUnique.mockResolvedValue(profile);

      await request(app.getHttpServer())
        .post('/auth/register/adopter')
        .set('Authorization', 'Bearer valid-token')
        .send(validData)
        .expect(200)
        .expect(profile);

      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it('should reject an existing account with another role', async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        ...profile,
        role: 'ADMIN',
      });

      await request(app.getHttpServer())
        .post('/auth/register/adopter')
        .set('Authorization', 'Bearer valid-token')
        .send(validData)
        .expect(409);

      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });
  });

  describe('Profile (GET /auth/profile)', () => {
    const profile = {
      id: 'database-user-123',
      firstName: 'Test',
      lastName: 'User',
      email: 'user@example.com',
      locality: 'Barcelona',
      role: 'ADOPTER',
      createdAt: '2026-12-23T12:00:00.000Z',
      updatedAt: '2026-12-23T12:00:00.000Z',
      shelter: null,
    };

    beforeEach(() => {
      firebaseMock.verifyIdToken.mockResolvedValue({
        uid: 'firebase-user-123',
        email: 'user@example.com',
        email_verified: true,
      });

      prismaMock.user.findUnique.mockResolvedValue(profile);
    });

    it('should return 401 when the authorization header is missing', async () => {
      await request(app.getHttpServer())
        .get('/auth/profile')
        .expect(401);

      expect(firebaseMock.verifyIdToken).not.toHaveBeenCalled();
      expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
    });

    it('should return 401 when the authorization header is malformed', async () => {
      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', 'Basic invalid-token')
        .expect(401);

      expect(firebaseMock.verifyIdToken).not.toHaveBeenCalled();
      expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
    });

    it('should return 401 when the token is invalid', async () => {
      firebaseMock.verifyIdToken.mockRejectedValue(
        new Error('Invalid ID token'),
      );

      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(firebaseMock.verifyIdToken)
        .toHaveBeenCalledExactlyOnceWith('invalid-token');

      expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
    });

    it.each([
      { role: 'ADOPTER', status: null },
      { role: 'ADMIN', status: null },
      { role: 'SHELTER', status: 'PENDING' },
      { role: 'SHELTER', status: 'APPROVED' },
      { role: 'SHELTER', status: 'REJECTED' },
    ])(
      'should return a $role profile with verification status $status',
      async ({ role, status }) => {
        const expectedProfile = {
          ...profile,
          role,
          shelter: status
            ? {
                id: 'shelter-123',
                name: 'Protectora NOI',
                nif: 'G12345678',
                verificationStatus: status,
                rejectionReason: status === 'REJECTED'
                  ? 'Missing documentation'
                  : null,
              }
            : null,
        };

        prismaMock.user.findUnique.mockResolvedValue(
          expectedProfile,
        );

        await request(app.getHttpServer())
          .get('/auth/profile')
          .set('Authorization', 'Bearer valid-token')
          .expect(200)
          .expect(expectedProfile);

        expect(firebaseMock.verifyIdToken)
          .toHaveBeenCalledExactlyOnceWith('valid-token');

        expect(prismaMock.user.findUnique)
          .toHaveBeenCalledExactlyOnceWith({
            where: {
              firebaseUid: 'firebase-user-123',
            },
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              locality: true,
              role: true,
              createdAt: true,
              updatedAt: true,
              shelter: {
                select: {
                  id: true,
                  name: true,
                  nif: true,
                  verificationStatus: true,
                  rejectionReason: true,
                },
              },
            },
          });

        expect(prismaMock.user.create).not.toHaveBeenCalled();
      },
    );

    it('should return 404 when the authenticated user has no profile', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', 'Bearer valid-token')
        .expect(404);

      expect(prismaMock.user.findUnique).toHaveBeenCalledTimes(1);
      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it('should return 500 when the database query fails', async () => {
      prismaMock.user.findUnique.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', 'Bearer valid-token')
        .expect(500);

      expect(prismaMock.user.findUnique).toHaveBeenCalledTimes(1);
      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });
  });

  describe('Registration (POST /auth/register/shelter)', () => {
    const validData = {
      firstName: 'Ana',
      lastName: 'Garcia',
      locality: 'Barcelona',
      shelterName: 'Protectora de prueba',
      nif: 'G12345678',
      registrationNumber: 'REG-001',
      contactEmail: 'contact@example.com',
      contactPhone: '+34600123456',
      shelterLocality: 'Badalona',
      acceptTerms: true,
    };

    const shelterProfile = {
      id: 'database-user-456',
      firstName: validData.firstName,
      lastName: validData.lastName,
      email: 'shelter@example.com',
      locality: validData.locality,
      role: 'SHELTER',
      createdAt: '2026-12-28T12:00:00.000Z',
      updatedAt: '2026-12-28T12:00:00.000Z',
      shelter: {
        id: 'database-shelter-456',
        name: validData.shelterName,
        nif: validData.nif,
        verificationStatus: 'PENDING',
        rejectionReason: null,
      },
    };

    beforeEach(() => {
      firebaseMock.verifyIdToken.mockResolvedValue({
        uid: 'firebase-shelter-456',
        email: 'shelter@example.com',
        email_verified: false,
      });

      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue(shelterProfile);
    });

    it('should register a shelter with the server-assigned role and pending status', async () => {
      await request(app.getHttpServer())
        .post('/auth/register/shelter')
        .set('Authorization', 'Bearer valid-token')
        .send(validData)
        .expect(200)
        .expect(shelterProfile);

      expect(prismaMock.user.create)
        .toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({
            data: expect.objectContaining({
              firebaseUid: 'firebase-shelter-456',
              email: 'shelter@example.com',
              role: 'SHELTER',
              termsAcceptedAt: expect.any(Date),
              termsVersion: '1.0',
              shelter: {
                create: expect.objectContaining({
                  name: validData.shelterName,
                  nif: validData.nif,
                  verificationStatus: 'PENDING',
                }),
              },
            }),
          }),
        );
    });

    it('should reject registration without a token', async () => {
      await request(app.getHttpServer())
        .post('/auth/register/shelter')
        .send(validData)
        .expect(401);

      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it('should reject a malformed authorization header', async () => {
      await request(app.getHttpServer())
        .post('/auth/register/shelter')
        .set('Authorization', 'Basic invalid-token')
        .send(validData)
        .expect(401);

      expect(firebaseMock.verifyIdToken).not.toHaveBeenCalled();
      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it('should reject an invalid token', async () => {
      firebaseMock.verifyIdToken.mockRejectedValue(
        new Error('Invalid token'),
      );

      await request(app.getHttpServer())
        .post('/auth/register/shelter')
        .set('Authorization', 'Bearer invalid-token')
        .send(validData)
        .expect(401);

      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it.each([
      { firstName: '' },
      { shelterName: '   ' },
      { nif: 'INVALID' },
      { registrationNumber: undefined },
      { contactEmail: 'invalid-email' },
      { contactPhone: 'invalid-phone' },
      { acceptTerms: false },
      { role: 'ADMIN' },
      { verificationStatus: 'APPROVED' },
      { firebaseUid: 'another-user' },
      { termsAcceptedAt: '2020-01-01T00:00:00.000Z' },
      { termsVersion: '0.1' },
    ])(
      'should reject invalid registration data: %j',
      async (invalidData) => {
        await request(app.getHttpServer())
          .post('/auth/register/shelter')
          .set('Authorization', 'Bearer valid-token')
          .send({
            ...validData,
            ...invalidData,
          })
          .expect(400);

        expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
        expect(prismaMock.user.create).not.toHaveBeenCalled();
      },
    );

    it('should return the existing shelter on registration retry', async () => {
      prismaMock.user.findUnique.mockResolvedValue(shelterProfile);

      await request(app.getHttpServer())
        .post('/auth/register/shelter')
        .set('Authorization', 'Bearer valid-token')
        .send(validData)
        .expect(200)
        .expect(shelterProfile);

      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it('should reject an existing account with another role', async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        ...shelterProfile,
        role: 'ADOPTER',
        shelter: null,
      });

      await request(app.getHttpServer())
        .post('/auth/register/shelter')
        .set('Authorization', 'Bearer valid-token')
        .send(validData)
        .expect(409);

      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it('should reject registration with a different NIF', async () => {
      prismaMock.user.findUnique.mockResolvedValue(shelterProfile);

      await request(app.getHttpServer())
        .post('/auth/register/shelter')
        .set('Authorization', 'Bearer valid-token')
        .send({
          ...validData,
          nif: 'G87654321',
        })
        .expect(409);

      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });
  });

  afterEach(async () => {
    await app.close();
  });
});