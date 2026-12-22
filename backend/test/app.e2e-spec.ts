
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

  afterEach(async () => {
    await app.close();
  });
});
