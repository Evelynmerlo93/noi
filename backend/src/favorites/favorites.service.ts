import {
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import {
    Role,
    VerificationStatus,
} from '../generated/prisma/enums.js';

@Injectable()
export class FavoritesService {
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    async findAll(firebaseUid: string) {
        const userId =
            await this.getAdopterId(firebaseUid);

        return this.prisma.favorite.findMany({
            where: {
                userId,
                cat: {
                    shelter: {
                        verificationStatus:
                            VerificationStatus.APPROVED,
                    },
                },
            },
            select: {
                catId: true,
                createdAt: true,
                cat: {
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
                        status: true,
                        shelter: {
                            select: {
                                id: true,
                                name: true,
                                locality: true,
                            },
                        },
                    },
                },
            },
            orderBy: [
                { createdAt: 'desc' },
                { id: 'desc' },
            ],
        });
    }

    async add(
        firebaseUid: string,
        catId: string,
    ) {
        const userId =
            await this.getAdopterId(firebaseUid);

        const cat = await this.prisma.cat.findFirst({
            where: {
                id: catId,
                shelter: {
                    verificationStatus:
                        VerificationStatus.APPROVED,
                },
            },
            select: {
                id: true,
            },
        });

        if (!cat) {
            throw new NotFoundException(
                'Cat not found',
            );
        }

        await this.prisma.favorite.createMany({
            data: [
                {
                    userId,
                    catId,
                },
            ],
            skipDuplicates: true,
        });

        return {
            catId,
            isFavorite: true,
        };
    }

    async remove(
        firebaseUid: string,
        catId: string,
    ): Promise<void> {
        const userId =
            await this.getAdopterId(firebaseUid);

        await this.prisma.favorite.deleteMany({
            where: {
                userId,
                catId,
            },
        });
    }

    private async getAdopterId(
        firebaseUid: string,
    ): Promise<string> {
        const user = await this.prisma.user.findUnique({
            where: {
                firebaseUid,
            },
            select: {
                id: true,
                role: true,
            },
        });

        if (!user || user.role !== Role.ADOPTER) {
            throw new ForbiddenException(
                'An adopter account is required',
            );
        }

        return user.id;
    }
}