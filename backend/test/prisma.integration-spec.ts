
import { Test, TestingModule } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaModule } from '../src/prisma/prisma.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Prisma database integration', () => {
    let module: TestingModule;
    let prisma: PrismaService;

    beforeAll(async () => {
        module = await Test.createTestingModule({
            imports: [PrismaModule],
        }).compile();

        prisma = module.get(PrismaService);

        await module.init();
    });

    afterAll(async () => {
        await module?.close();
    });

    it('should connect to PostgreSQL', async () => {
        const result = await prisma.$queryRaw`SELECT 1 AS connected`;

        expect(result).toEqual([{ connected: 1 }]);
    });

    it('should query all NOI models', async () => {
        const counts = await Promise.all([
            prisma.user.count(),
            prisma.shelter.count(),
            prisma.cat.count(),
            prisma.favorite.count(),
            prisma.adoptionRequest.count(),
            prisma.activity.count(),
        ]);

        expect(counts).toHaveLength(6);

        counts.forEach((count) => {
            expect(count).toBeGreaterThanOrEqual(0);
        });
    });
});
