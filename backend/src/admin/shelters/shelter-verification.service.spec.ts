import {
    BadRequestException,
    ConflictException,
    NotFoundException,
} from '@nestjs/common';

import { ShelterVerificationService } from './shelter-verification.service.js';
import type { UpdateShelterVerificationDto } from './dto/update-shelter-verification.dto.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { VerificationStatus } from '../../generated/prisma/enums.js';

describe('ShelterVerificationService', () => {
    let service: ShelterVerificationService;

    const prismaMock = {
        shelter: {
            findMany: vi.fn(),
            findUnique: vi.fn(),
            update: vi.fn(),
        },
    };

    const shelterId = 'shelter-test-123';

    const pendingShelter = {
        id: shelterId,
        name: 'Protectora Patitas de Luna',
        verificationStatus: VerificationStatus.PENDING,
        rejectionReason: null,
    };

    const approvedShelter = {
        ...pendingShelter,
        verificationStatus: VerificationStatus.APPROVED,
    };

    function recordNotFoundError() {
        return new Prisma.PrismaClientKnownRequestError(
            'Record not found',
            {
                code: 'P2025',
                clientVersion: '7.10.1',
            },
        );
    }

    beforeEach(() => {
        vi.resetAllMocks();

        prismaMock.shelter.findMany.mockResolvedValue([
            pendingShelter,
        ]);

        prismaMock.shelter.update.mockResolvedValue(
            approvedShelter,
        );

        service = new ShelterVerificationService(
            prismaMock as unknown as PrismaService,
        );
    });

    it('should return pending shelters ordered by creation date', async () => {
        await expect(
            service.findPending(),
        ).resolves.toEqual([pendingShelter]);

        expect(
            prismaMock.shelter.findMany,
        ).toHaveBeenCalledExactlyOnceWith({
            where: {
                verificationStatus: VerificationStatus.PENDING,
            },
            select: expect.any(Object),
            orderBy: [
                { createdAt: 'asc' },
                { id: 'asc' },
            ],
        });
    });

    it('should return an empty list when no shelters are pending', async () => {
        prismaMock.shelter.findMany.mockResolvedValue([]);

        await expect(
            service.findPending(),
        ).resolves.toEqual([]);
    });

    it('should approve a pending shelter', async () => {
        await expect(
            service.updateVerification(shelterId, {
                verificationStatus: VerificationStatus.APPROVED,
            }),
        ).resolves.toEqual(approvedShelter);

        expect(
            prismaMock.shelter.update,
        ).toHaveBeenCalledExactlyOnceWith({
            where: {
                id: shelterId,
                verificationStatus: VerificationStatus.PENDING,
            },
            data: {
                verificationStatus: VerificationStatus.APPROVED,
                rejectionReason: null,
            },
            select: expect.any(Object),
        });
    });

    it('should reject a pending shelter and preserve the normalized reason', async () => {
        const rejectionReason =
            'Registration documents are incomplete';

        const rejectedShelter = {
            ...pendingShelter,
            verificationStatus: VerificationStatus.REJECTED,
            rejectionReason,
        };

        prismaMock.shelter.update.mockResolvedValue(
            rejectedShelter,
        );

        await expect(
            service.updateVerification(shelterId, {
                verificationStatus: VerificationStatus.REJECTED,
                rejectionReason: `  ${rejectionReason}  `,
            }),
        ).resolves.toEqual(rejectedShelter);

        expect(
            prismaMock.shelter.update,
        ).toHaveBeenCalledExactlyOnceWith({
            where: {
                id: shelterId,
                verificationStatus: VerificationStatus.PENDING,
            },
            data: {
                verificationStatus: VerificationStatus.REJECTED,
                rejectionReason,
            },
            select: expect.any(Object),
        });
    });

    it.each([
        undefined,
        '',
        '   ',
        'a'.repeat(501),
    ])(
        'should reject an invalid rejection reason',
        async (rejectionReason) => {
            await expect(
                service.updateVerification(shelterId, {
                    verificationStatus: VerificationStatus.REJECTED,
                    rejectionReason,
                }),
            ).rejects.toBeInstanceOf(BadRequestException);

            expect(
                prismaMock.shelter.update,
            ).not.toHaveBeenCalled();
        },
    );

    it('should reject an approval containing a rejection reason', async () => {
        await expect(
            service.updateVerification(shelterId, {
                verificationStatus: VerificationStatus.APPROVED,
                rejectionReason: 'Unexpected reason',
            }),
        ).rejects.toBeInstanceOf(BadRequestException);

        expect(
            prismaMock.shelter.update,
        ).not.toHaveBeenCalled();
    });

    it('should reject an attempt to restore the pending status', async () => {
        const dto = {
            verificationStatus: VerificationStatus.PENDING,
        } as unknown as UpdateShelterVerificationDto;

        await expect(
            service.updateVerification(shelterId, dto),
        ).rejects.toBeInstanceOf(BadRequestException);

        expect(
            prismaMock.shelter.update,
        ).not.toHaveBeenCalled();
    });

    it('should return a not found error for a nonexistent shelter', async () => {
        prismaMock.shelter.update.mockRejectedValue(
            recordNotFoundError(),
        );

        prismaMock.shelter.findUnique.mockResolvedValue(null);

        await expect(
            service.updateVerification(shelterId, {
                verificationStatus: VerificationStatus.APPROVED,
            }),
        ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('should prevent changing a shelter that has already been reviewed', async () => {
        prismaMock.shelter.update.mockRejectedValue(
            recordNotFoundError(),
        );

        prismaMock.shelter.findUnique.mockResolvedValue({
            id: shelterId,
        });

        await expect(
            service.updateVerification(shelterId, {
                verificationStatus: VerificationStatus.APPROVED,
            }),
        ).rejects.toBeInstanceOf(ConflictException);
    });

    it('should propagate unexpected database errors', async () => {
        const error = new Error('Database connection failed');

        prismaMock.shelter.update.mockRejectedValue(error);

        await expect(
            service.updateVerification(shelterId, {
                verificationStatus: VerificationStatus.APPROVED,
            }),
        ).rejects.toBe(error);
    });
});