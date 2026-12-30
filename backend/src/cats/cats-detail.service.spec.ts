import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { CatsService } from './cats.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';

import {
    CatStatus,
    VerificationStatus,
} from '../generated/prisma/enums.js';

describe('CatsService detail', () => {
    let service: CatsService;

    const prismaMock = {
        cat: {
            findFirst: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        },
    };

    const cloudinaryMock = {
        uploadCatImage: vi.fn(),
        deleteImage: vi.fn(),
    };

    const catId = 'cat-123';

    const catDetail = {
        id: catId,
        name: 'Mimi',
        birthDate: new Date('2026-04-15'),
        isBirthDateEstimated: false,
        sex: 'MALE',
        size: 'MEDIUM',
        weight: 4,
        photoUrl: 'https://example.com/mimi.jpg',
        story: 'Mimi busca una familia.',
        personality: ['AFFECTIONATE', 'CALM'],
        personalityNotes: null,
        activityLevel: 'MEDIUM',
        isNeutered: 'YES',
        isVaccinated: 'YES',
        isDewormed: 'YES',
        hasMicrochip: 'YES',
        hasSpecialNeeds: false,
        healthNotes: null,
        goodWithCats: 'YES',
        goodWithDogs: 'NO',
        goodWithChildren: 'YES',
        status: CatStatus.AVAILABLE,
        intakeDate: new Date('2026-12-10'),
        shelter: {
            id: 'shelter-123',
            name: 'Protectora Patitas de Luna',
            locality: 'Badalona',
        },
    };

    beforeEach(async () => {
        vi.resetAllMocks();

        prismaMock.cat.findFirst
            .mockResolvedValue(catDetail);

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

    it('should return the detail of an existing cat', async () => {
        const result = await service.findById(catId);

        expect(result).toEqual(catDetail);
    });

    it('should query the requested cat from an approved shelter using public fields', async () => {
        await service.findById(catId);

        expect(prismaMock.cat.findFirst)
            .toHaveBeenCalledExactlyOnceWith({
                where: {
                    id: catId,
                    shelter: {
                        verificationStatus:
                            VerificationStatus.APPROVED,
                    },
                },
                select: {
                    id: true,
                    name: true,
                    birthDate: true,
                    isBirthDateEstimated: true,
                    sex: true,
                    size: true,
                    weight: true,
                    photoUrl: true,
                    story: true,
                    personality: true,
                    personalityNotes: true,
                    activityLevel: true,
                    isNeutered: true,
                    isVaccinated: true,
                    isDewormed: true,
                    hasMicrochip: true,
                    hasSpecialNeeds: true,
                    healthNotes: true,
                    goodWithCats: true,
                    goodWithDogs: true,
                    goodWithChildren: true,
                    status: true,
                    intakeDate: true,
                    shelter: {
                        select: {
                            id: true,
                            name: true,
                            locality: true,
                        },
                    },
                },
            });
    });

    it.each([
        CatStatus.IN_PROCESS,
        CatStatus.ADOPTED,
    ])(
        'should preserve the cat availability status %s',
        async (status) => {
            prismaMock.cat.findFirst.mockResolvedValue({
                ...catDetail,
                status,
            });

            const result = await service.findById(catId);

            expect(result.status).toBe(status);
        },
    );

    it('should return not found when no eligible cat exists', async () => {
        prismaMock.cat.findFirst.mockResolvedValue(null);

        await expect(service.findById(catId))
            .rejects.toBeInstanceOf(NotFoundException);
    });

    it('should not modify cats or photographs when reading the detail', async () => {
        await service.findById(catId);

        expect(prismaMock.cat.create)
            .not.toHaveBeenCalled();

        expect(prismaMock.cat.update)
            .not.toHaveBeenCalled();

        expect(prismaMock.cat.delete)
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

        prismaMock.cat.findFirst.mockRejectedValue(
            databaseError,
        );

        await expect(service.findById(catId))
            .rejects.toBe(databaseError);
    });
});