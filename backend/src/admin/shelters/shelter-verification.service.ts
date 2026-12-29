import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import {
    VerificationStatus,
} from '../../generated/prisma/enums.js';

import type {
    UpdateShelterVerificationDto,
} from './dto/update-shelter-verification.dto.js';

const shelterVerificationSelect = {
    id: true,
    name: true,
    nif: true,
    registrationNumber: true,
    contactEmail: true,
    contactPhone: true,
    locality: true,
    website: true,
    publicAddress: true,
    verificationStatus: true,
    rejectionReason: true,
    createdAt: true,
    updatedAt: true,
    user: {
        select: {
            firstName: true,
            lastName: true,
            email: true,
            locality: true,
        },
    },
} as const satisfies Prisma.ShelterSelect;

@Injectable()
export class ShelterVerificationService {
    constructor(
        private readonly prisma: PrismaService,
    ) { }

    async findPending() {
        return this.prisma.shelter.findMany({
            where: {
                verificationStatus: VerificationStatus.PENDING,
            },
            select: shelterVerificationSelect,
            orderBy: [
                { createdAt: 'asc' },
                { id: 'asc' },
            ],
        });
    }

    async updateVerification(
        shelterId: string,
        dto: UpdateShelterVerificationDto,
    ) {
        const { verificationStatus } = dto;
        const rejectionReason = dto.rejectionReason?.trim();

        if (
            verificationStatus !== VerificationStatus.APPROVED &&
            verificationStatus !== VerificationStatus.REJECTED
        ) {
            throw new BadRequestException(
                'Invalid verification status',
            );
        }

        if (
            verificationStatus === VerificationStatus.REJECTED &&
            (!rejectionReason || rejectionReason.length > 500)
        ) {
            throw new BadRequestException(
                'A valid rejection reason is required',
            );
        }

        if (
            verificationStatus === VerificationStatus.APPROVED &&
            dto.rejectionReason !== undefined
        ) {
            throw new BadRequestException(
                'An approved shelter cannot have a rejection reason',
            );
        }

        try {
            return await this.prisma.shelter.update({
                where: {
                    id: shelterId,
                    verificationStatus: VerificationStatus.PENDING,
                },
                data: {
                    verificationStatus,
                    rejectionReason:
                        verificationStatus === VerificationStatus.REJECTED
                            ? rejectionReason
                            : null,
                },
                select: shelterVerificationSelect,
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                const shelter = await this.prisma.shelter.findUnique({
                    where: {
                        id: shelterId,
                    },
                    select: {
                        id: true,
                    },
                });

                if (!shelter) {
                    throw new NotFoundException(
                        'Shelter not found',
                    );
                }

                throw new ConflictException(
                    'Shelter has already been reviewed',
                );
            }

            throw error;
        }
    }
}