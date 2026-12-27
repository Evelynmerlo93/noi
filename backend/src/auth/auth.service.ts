import {
    Injectable,
    BadRequestException,
    ConflictException,
    NotFoundException,
} from '@nestjs/common';

import type { DecodedIdToken } from 'firebase-admin/auth';

import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { Role } from '../generated/prisma/enums.js';
import type { RegisterAdopterDto } from './dto/register-adopter.dto.js';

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

@Injectable()
export class AuthService {
    constructor(private readonly prisma: PrismaService) { }

    async getProfile(uid: string) {
        const profile = await this.prisma.user.findUnique({
            where: { firebaseUid: uid },
            select: profileSelect,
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
}