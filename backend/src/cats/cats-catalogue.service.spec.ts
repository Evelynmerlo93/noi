import { Test } from '@nestjs/testing';

import { CatsService } from './cats.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';

import {
    CatStatus,
    VerificationStatus,
} from '../generated/prisma/enums.js';

describe('CatsService catalogue', () => {
    let service: CatsService;

    const prismaMock = {
        cat: {
            findMany: vi.fn(),
            create: vi.fn(),
        },
    };

    const cloudinaryMock = {
        uploadCatImage: vi.fn(),
        deleteImage: vi.fn(),
    };

    const availableCat = {
        id: 'cat-123',
        name: 'Mimi',
        birthDate: new Date('2026-04-15'),
        isBirthDateEstimated: false,
        sex: 'MALE',
        size: 'MEDIUM',
        photoUrl: 'https://example.com/mimi.jpg',
        personality: ['AFFECTIONATE', 'CALM'],
        activityLevel: 'MEDIUM',
        hasSpecialNeeds: false,
        intakeDate: new Date('2026-12-10'),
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

        const module = await Test.createTestingModule({
            providers: [
                CatsService,
                {
                    provide: PrismaService,
                    useValue: prismaMock,
                },
                {
                    provide: CloudinaryService,
                    useValue: cloudinaryMock,
                },
            ],
        }).compile();

        service = module.get(CatsService);
    });

    it('should return the available cats', async () => {
        const result = await service.findAvailable();

        expect(result).toEqual([availableCat]);
    });

    it('should query only available cats from approved shelters', async () => {
        await service.findAvailable();

        expect(prismaMock.cat.findMany)
            .toHaveBeenCalledExactlyOnceWith({
                where: {
                    status: CatStatus.AVAILABLE,
                    shelter: {
                        verificationStatus: VerificationStatus.APPROVED,
                    },
                },
                select: {
                    id: true,
                    name: true,
                    birthDate: true,
                    isBirthDateEstimated: true,
                    sex: true,
                    size: true,
                    photoUrl: true,
                    personality: true,
                    activityLevel: true,
                    hasSpecialNeeds: true,
                    intakeDate: true,
                    shelter: {
                        select: {
                            id: true,
                            name: true,
                            locality: true,
                        },
                    },
                },
                orderBy: [
                    { intakeDate: 'asc' },
                    { id: 'asc' },
                ],
            });
    });

    it('should return an empty array when there are no available cats', async () => {
        prismaMock.cat.findMany.mockResolvedValue([]);

        const result = await service.findAvailable();

        expect(result).toEqual([]);
    });

    it('should not modify cats or photographs when reading the catalogue', async () => {
        await service.findAvailable();

        expect(prismaMock.cat.create)
            .not.toHaveBeenCalled();

        expect(cloudinaryMock.uploadCatImage)
            .not.toHaveBeenCalled();

        expect(cloudinaryMock.deleteImage)
            .not.toHaveBeenCalled();
    });

    it('should propagate unexpected database errors', async () => {
        const databaseError = new Error(
            'Database connection failed',
        );

        prismaMock.cat.findMany.mockRejectedValue(
            databaseError,
        );

        await expect(service.findAvailable())
            .rejects.toBe(databaseError);
    });
});