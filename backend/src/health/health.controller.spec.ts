import { Test, TestingModule } from '@nestjs/testing';
import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('HealthController', () => {
  let controller: HealthController;

  const prismaMock = {
    $queryRaw: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return the health status', () => {
    expect(controller.getHealth()).toEqual({
      status: 'ok',
    });

    expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
  });

  it('should return readiness when the database is available', async () => {
    prismaMock.$queryRaw.mockResolvedValue([{ result: 1 }]);

    await expect(controller.getReadiness()).resolves.toEqual({
      status: 'ok',
      database: 'up',
    });

    expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it('should throw an exception when the database is unavailable', async () => {
    prismaMock.$queryRaw.mockRejectedValue(
      new Error('Database connection failed'),
    );

    await expect(controller.getReadiness()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});
