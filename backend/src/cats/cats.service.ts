import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    Logger,
    NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';

import {
    CatStatus,
    Compatibility,
    HealthStatus,
    VerificationStatus,
} from '../generated/prisma/enums.js';

import type { CreateCatDto } from './dto/create-cat.dto.js';

@Injectable()
export class CatsService {
    private readonly logger = new Logger(CatsService.name);

    constructor(
        private readonly prisma: PrismaService,
        private readonly cloudinaryService: CloudinaryService,
    ) {}

    async findAvailable() {
        return this.prisma.cat.findMany({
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
    }

    async findById(id: string) {
        const cat = await this.prisma.cat.findFirst({
            where: {
                id,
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

        if (!cat) {
            throw new NotFoundException(
                'Cat not found',
            );
        }

        return cat;
    }

    async create(
        shelterId: string,
        dto: CreateCatDto,
        imageBuffer: Buffer,
    ) {
        if (!shelterId) {
            throw new ForbiddenException(
                'An approved shelter is required',
            );
        }

        const birthDate = new Date(
            `${dto.birthDate}T00:00:00.000Z`,
        );

        const intakeDate = new Date(
            `${dto.intakeDate}T00:00:00.000Z`,
        );

        this.validateDates(birthDate, intakeDate);

        const image =
            await this.cloudinaryService.uploadCatImage(imageBuffer);

        try {
            return await this.prisma.cat.create({
                data: {
                    shelterId,
                    name: dto.name,
                    birthDate,
                    isBirthDateEstimated: dto.isBirthDateEstimated,
                    sex: dto.sex,
                    size: dto.size,
                    weight: dto.weight ?? null,
                    photoUrl: image.secureUrl,
                    story: dto.story,
                    personality: dto.personality,
                    personalityNotes: dto.personalityNotes ?? null,
                    activityLevel: dto.activityLevel,
                    isNeutered: dto.isNeutered ?? HealthStatus.UNKNOWN,
                    isVaccinated: dto.isVaccinated ?? HealthStatus.UNKNOWN,
                    isDewormed: dto.isDewormed ?? HealthStatus.UNKNOWN,
                    hasMicrochip: dto.hasMicrochip ?? HealthStatus.UNKNOWN,
                    hasSpecialNeeds: dto.hasSpecialNeeds,
                    healthNotes: dto.healthNotes ?? null,
                    goodWithCats: dto.goodWithCats ?? Compatibility.UNKNOWN,
                    goodWithDogs: dto.goodWithDogs ?? Compatibility.UNKNOWN,
                    goodWithChildren:
                        dto.goodWithChildren ?? Compatibility.UNKNOWN,
                    status: CatStatus.AVAILABLE,
                    intakeDate,
                    adoptedAt: null,
                },
            });
        } catch (error) {
            try {
                await this.cloudinaryService.deleteImage(
                    image.publicId,
                );
            } catch {
                this.logger.error(
                    'Unable to clean up an unused cat image',
                );
            }

            throw error;
        }
    }

    private validateDates(
        birthDate: Date,
        intakeDate: Date,
    ): void {
        if (
            Number.isNaN(birthDate.getTime()) ||
            Number.isNaN(intakeDate.getTime())
        ) {
            throw new BadRequestException(
                'Invalid cat dates',
            );
        }

        const currentDate = new Date();

        const today = new Date(Date.UTC(
            currentDate.getUTCFullYear(),
            currentDate.getUTCMonth(),
            currentDate.getUTCDate(),
        ));

        if (birthDate > today) {
            throw new BadRequestException(
                'The birth date cannot be in the future',
            );
        }

        if (intakeDate > today) {
            throw new BadRequestException(
                'The intake date cannot be in the future',
            );
        }

        if (intakeDate < birthDate) {
            throw new BadRequestException(
                'The intake date cannot be before the birth date',
            );
        }
    }
}