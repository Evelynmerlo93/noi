import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    BadGatewayException,
    BadRequestException,
    ForbiddenException,
    Logger,
} from '@nestjs/common';

import {
    ActivityLevel,
    CatSex,
    CatSize,
    CatStatus,
    Compatibility,
    HealthStatus,
    Personality,
} from '../generated/prisma/enums.js';

import type { PrismaService } from '../prisma/prisma.service.js';
import type { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import type { CreateCatDto } from './dto/create-cat.dto.js';

import { CatsService } from './cats.service.js';

describe('CatsService', () => {
    let service: CatsService;

    const prismaMock = {
        cat: {
            create: vi.fn(),
        },
    };

    const cloudinaryMock = {
        uploadCatImage: vi.fn(),
        deleteImage: vi.fn(),
    };

    const shelterId = 'shelter-123';
    const imageBuffer = Buffer.from('mock-image');

    const uploadedImage = {
        publicId: 'noi/cats/test-cat',
        secureUrl: 'https://res.cloudinary.com/test/image/upload/cat.jpg',
    };

    const validDto: CreateCatDto = {
        name: 'Luna',
        birthDate: '2024-06-15',
        isBirthDateEstimated: true,
        sex: CatSex.FEMALE,
        size: CatSize.MEDIUM,
        story: 'Luna busca una familia.',
        personality: [Personality.CALM],
        activityLevel: ActivityLevel.MEDIUM,
        hasSpecialNeeds: false,
        intakeDate: '2026-12-01',
    };

    const createdCat = {
        id: 'cat-123',
        name: 'Luna',
        shelterId,
        photoUrl: uploadedImage.secureUrl,
        status: CatStatus.AVAILABLE,
    };

    beforeEach(() => {
        vi.resetAllMocks();
        vi.useFakeTimers();

        vi.setSystemTime(
            new Date('2026-12-29T12:00:00.000Z'),
        );

        cloudinaryMock.uploadCatImage
            .mockResolvedValue(uploadedImage);

        cloudinaryMock.deleteImage
            .mockResolvedValue(undefined);

        prismaMock.cat.create
            .mockResolvedValue(createdCat);

        service = new CatsService(
            prismaMock as unknown as PrismaService,
            cloudinaryMock as unknown as CloudinaryService,
        );
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.useRealTimers();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should create a cat associated with the approved shelter', async () => {
        const result = await service.create(
            shelterId,
            validDto,
            imageBuffer,
        );

        expect(result).toEqual(createdCat);

        expect(cloudinaryMock.uploadCatImage)
            .toHaveBeenCalledExactlyOnceWith(imageBuffer);

        expect(prismaMock.cat.create)
            .toHaveBeenCalledExactlyOnceWith({
                data: {
                    shelterId,
                    name: validDto.name,
                    birthDate: new Date('2024-06-15T00:00:00.000Z'),
                    isBirthDateEstimated: true,
                    sex: CatSex.FEMALE,
                    size: CatSize.MEDIUM,
                    weight: null,
                    photoUrl: uploadedImage.secureUrl,
                    story: validDto.story,
                    personality: [Personality.CALM],
                    personalityNotes: null,
                    activityLevel: ActivityLevel.MEDIUM,
                    isNeutered: HealthStatus.UNKNOWN,
                    isVaccinated: HealthStatus.UNKNOWN,
                    isDewormed: HealthStatus.UNKNOWN,
                    hasMicrochip: HealthStatus.UNKNOWN,
                    hasSpecialNeeds: false,
                    healthNotes: null,
                    goodWithCats: Compatibility.UNKNOWN,
                    goodWithDogs: Compatibility.UNKNOWN,
                    goodWithChildren: Compatibility.UNKNOWN,
                    status: CatStatus.AVAILABLE,
                    intakeDate: new Date('2026-12-01T00:00:00.000Z'),
                    adoptedAt: null,
                },
            });

        expect(cloudinaryMock.deleteImage)
            .not.toHaveBeenCalled();
    });

    it('should preserve optional information when provided', async () => {
        const dto: CreateCatDto = {
            ...validDto,
            weight: 4.5,
            personalityNotes: 'Es cariñosa.',
            isNeutered: HealthStatus.YES,
            isVaccinated: HealthStatus.YES,
            isDewormed: HealthStatus.YES,
            hasMicrochip: HealthStatus.NO,
            hasSpecialNeeds: true,
            healthNotes: 'Necesita alimentación especial.',
            goodWithCats: Compatibility.YES,
            goodWithDogs: Compatibility.NO,
            goodWithChildren: Compatibility.YES,
        };

        await service.create(shelterId, dto, imageBuffer);

        expect(prismaMock.cat.create)
            .toHaveBeenCalledWith({
                data: expect.objectContaining({
                    weight: 4.5,
                    personalityNotes: 'Es cariñosa.',
                    isNeutered: HealthStatus.YES,
                    isVaccinated: HealthStatus.YES,
                    isDewormed: HealthStatus.YES,
                    hasMicrochip: HealthStatus.NO,
                    hasSpecialNeeds: true,
                    healthNotes: 'Necesita alimentación especial.',
                    goodWithCats: Compatibility.YES,
                    goodWithDogs: Compatibility.NO,
                    goodWithChildren: Compatibility.YES,
                }),
            });
    });

    it('should ignore untrusted server-controlled fields', async () => {
        const untrustedDto = {
            ...validDto,
            shelterId: 'another-shelter',
            status: CatStatus.ADOPTED,
            photoUrl: 'https://example.com/image.jpg',
            adoptedAt: new Date(),
        };

        await service.create(
            shelterId,
            untrustedDto,
            imageBuffer,
        );

        expect(prismaMock.cat.create)
            .toHaveBeenCalledWith({
                data: expect.objectContaining({
                    shelterId,
                    status: CatStatus.AVAILABLE,
                    photoUrl: uploadedImage.secureUrl,
                    adoptedAt: null,
                }),
            });
    });

    it('should reject publication without a shelter ID', async () => {
        await expect(
            service.create('', validDto, imageBuffer),
        ).rejects.toThrow(ForbiddenException);

        expect(cloudinaryMock.uploadCatImage)
            .not.toHaveBeenCalled();

        expect(prismaMock.cat.create)
            .not.toHaveBeenCalled();
    });

    it.each([
        ['invalid-date', '2026-12-01'],
        ['2024-06-15', 'invalid-date'],
        ['2027-01-01', '2026-12-01'],
        ['2024-06-15', '2027-01-01'],
        ['2024-06-15', '2024-06-14'],
    ])(
        'should reject invalid dates: %s and %s',
        async (birthDate, intakeDate) => {
            const dto = {
                ...validDto,
                birthDate,
                intakeDate,
            };

            await expect(
                service.create(shelterId, dto, imageBuffer),
            ).rejects.toThrow(BadRequestException);

            expect(cloudinaryMock.uploadCatImage)
                .not.toHaveBeenCalled();

            expect(prismaMock.cat.create)
                .not.toHaveBeenCalled();
        },
    );

    it('should accept the current date as the intake date', async () => {
        const dto = {
            ...validDto,
            intakeDate: '2026-12-29',
        };

        await expect(
            service.create(shelterId, dto, imageBuffer),
        ).resolves.toEqual(createdCat);
    });

    it('should not create a cat when the image upload fails', async () => {
        cloudinaryMock.uploadCatImage.mockRejectedValue(
            new BadGatewayException('Unable to upload the image'),
        );

        await expect(
            service.create(shelterId, validDto, imageBuffer),
        ).rejects.toThrow(BadGatewayException);

        expect(prismaMock.cat.create)
            .not.toHaveBeenCalled();

        expect(cloudinaryMock.deleteImage)
            .not.toHaveBeenCalled();
    });

    it('should delete the uploaded image when database creation fails', async () => {
        const databaseError = new Error(
            'Database connection failed',
        );

        prismaMock.cat.create.mockRejectedValue(
            databaseError,
        );

        await expect(
            service.create(shelterId, validDto, imageBuffer),
        ).rejects.toBe(databaseError);

        expect(cloudinaryMock.deleteImage)
            .toHaveBeenCalledExactlyOnceWith(
                uploadedImage.publicId,
            );
    });

    it('should preserve the original error when image cleanup fails', async () => {
        const loggerSpy = vi.spyOn(
            Logger.prototype,
            'error',
        ).mockImplementation(() => undefined);

        const databaseError = new Error(
            'Database connection failed',
        );

        prismaMock.cat.create.mockRejectedValue(
            databaseError,
        );

        cloudinaryMock.deleteImage.mockRejectedValue(
            new Error('Image deletion failed'),
        );

        await expect(
            service.create(shelterId, validDto, imageBuffer),
        ).rejects.toBe(databaseError);

        expect(loggerSpy)
            .toHaveBeenCalledWith(
                'Unable to clean up an unused cat image',
            );
    });
});