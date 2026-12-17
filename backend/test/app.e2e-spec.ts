import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Application (e2e)', () => {
  let app: INestApplication<App>;

  const prismaMock = {
    $queryRaw: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      })
        .overrideProvider(PrismaService)
        .useValue(prismaMock)
        .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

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

  afterEach(async () => {
    await app.close();
  });
});
