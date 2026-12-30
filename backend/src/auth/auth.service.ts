import {
    Injectable,
    BadRequestException,
    ConflictException,
    NotFoundException,
} from '@nestjs/common';

import type { DecodedIdToken } from 'firebase-admin/auth';

import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import {
    Role,
    VerificationStatus,
} from '../generated/prisma/enums.js';

import type { RegisterAdopterDto } from './dto/register-adopter.dto.js';
import type { RegisterShelterDto } from './dto/register-shelter.dto.js';

const CURRENT_TERMS_VERSION = '1.0';

const profileSelect = {
    id: true,
    firstName: true,
    lastName: true,
    email: true,
    locality: true,
    role: true,
    createdAt: true,
    updatedAt: true,
} as const satisfies Prisma.UserSelect;

const shelterProfileSelect = {
    ...profileSelect,
    shelter: {
        select: {
            id: true,
            name: true,
            nif: true,
            verificationStatus: true,
            rejectionReason: true,
        },
    },
} as const satisfies Prisma.UserSelect;

@Injectable()
export class AuthService {
    constructor(private readonly prisma: PrismaService) {}

    async getProfile(uid: string) {
        const profile = await this.prisma.user.findUnique({
            where: { firebaseUid: uid },
            select: shelterProfileSelect,
        });

        if (!profile) {
            throw new NotFoundException('User profile not found');
        }

        return profile;
    }

    async registerAdopter(
        identity: Pick<DecodedIdToken, 'uid' | 'email'>,
        dto: RegisterAdopterDto,
    ) {
        if (!identity.email?.trim()) {
            throw new BadRequestException(
                'The authenticated user must have an email',
            );
        }

        const email = identity.email.trim().toLowerCase();

        const existingUser = await this.prisma.user.findUnique({
            where: { firebaseUid: identity.uid },
            select: profileSelect,
        });

        if (existingUser) {
            if (
                existingUser.role !== Role.ADOPTER ||
                existingUser.email !== email
            ) {
                throw new ConflictException(
                    'An account already exists',
                );
            }

            return existingUser;
        }

        try {
            return await this.prisma.user.create({
                data: {
                    firebaseUid: identity.uid,
                    firstName: dto.firstName,
                    lastName: dto.lastName,
                    email,
                    locality: dto.locality,
                    role: Role.ADOPTER,
                    termsAcceptedAt: new Date(),
                    termsVersion: CURRENT_TERMS_VERSION,
                },
                select: profileSelect,
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                const registeredUser = await this.prisma.user.findUnique({
                    where: { firebaseUid: identity.uid },
                    select: profileSelect,
                });

                if (
                    registeredUser?.role === Role.ADOPTER &&
                    registeredUser.email === email
                ) {
                    return registeredUser;
                }

                throw new ConflictException(
                    'An account already exists',
                );
            }

            throw error;
        }
    }

    async registerShelter(
        identity: Pick<DecodedIdToken, 'uid' | 'email'>,
        dto: RegisterShelterDto,
    ) {
        if (!identity.email?.trim()) {
            throw new BadRequestException(
                'The authenticated user must have an email',
            );
        }

        const email = identity.email.trim().toLowerCase();

        const existingUser = await this.prisma.user.findUnique({
            where: { firebaseUid: identity.uid },
            select: shelterProfileSelect,
        });

        if (existingUser) {
            if (
                existingUser.role !== Role.SHELTER ||
                existingUser.email !== email ||
                existingUser.shelter?.nif !== dto.nif
            ) {
                throw new ConflictException(
                    'An account already exists',
                );
            }

            return existingUser;
        }

        try {
            return await this.prisma.user.create({
                data: {
                    firebaseUid: identity.uid,
                    firstName: dto.firstName,
                    lastName: dto.lastName,
                    email,
                    locality: dto.locality,
                    role: Role.SHELTER,
                    termsAcceptedAt: new Date(),
                    termsVersion: CURRENT_TERMS_VERSION,
                    shelter: {
                        create: {
                            name: dto.shelterName,
                            nif: dto.nif,
                            registrationNumber: dto.registrationNumber,
                            contactEmail: dto.contactEmail,
                            contactPhone: dto.contactPhone,
                            locality: dto.shelterLocality,
                            website: dto.website,
                            publicAddress: dto.publicAddress,
                            verificationStatus: VerificationStatus.PENDING,
                        },
                    },
                },
                select: shelterProfileSelect,
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                const registeredUser = await this.prisma.user.findUnique({
                    where: { firebaseUid: identity.uid },
                    select: shelterProfileSelect,
                });

                if (
                    registeredUser?.role === Role.SHELTER &&
                    registeredUser.email === email &&
                    registeredUser.shelter?.nif === dto.nif
                ) {
                    return registeredUser;
                }

                throw new ConflictException(
                    'An account or shelter already exists',
                );
            }

            throw error;
        }
    }
}