
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from './prisma.service.js';

describe('PrismaService', () => {
  let service: PrismaService;

  beforeEach(() => {
    vi.stubEnv(
      'DATABASE_URL',
      'postgresql://test:test@localhost:5432/noi_test',
    );

    service = new PrismaService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should connect when the module initializes', async () => {
    const connectSpy = vi
      .spyOn(service, '$connect')
      .mockResolvedValue(undefined);

    await service.onModuleInit();

    expect(connectSpy).toHaveBeenCalledOnce();
  });

  it('should disconnect when the module is destroyed', async () => {
    const disconnectSpy = vi
      .spyOn(service, '$disconnect')
      .mockResolvedValue(undefined);

    await service.onModuleDestroy();

    expect(disconnectSpy).toHaveBeenCalledOnce();
  });

  it('should throw an error when DATABASE_URL is missing', () => {
    vi.stubEnv('DATABASE_URL', '');

    expect(() => new PrismaService()).toThrow(
      'DATABASE_URL is not configured',
    );
  });
});
