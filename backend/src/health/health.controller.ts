import {
    Controller,
    Get,
    ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('health')
export class HealthController {
    constructor(private readonly prisma: PrismaService) { }

    @Get()
    getHealth() {
        return { status: 'ok' };
    }

    @Get('ready')
    async getReadiness() {
        try {
            await this.prisma.$queryRaw`SELECT 1`;

            return {
                status: 'ok',
                database: 'up',
            };
        } catch {
            throw new ServiceUnavailableException({
                status: 'error',
                database: 'down',
            });
        }
    }
}
