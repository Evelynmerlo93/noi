import { Transform } from 'class-transformer';
import {
    IsIn,
    IsString,
    Length,
    ValidateIf,
} from 'class-validator';

import {
    VerificationStatus,
} from '../../../generated/prisma/enums.js';

export class UpdateShelterVerificationDto {
    @IsIn([
        VerificationStatus.APPROVED,
        VerificationStatus.REJECTED,
    ])
    verificationStatus!:
        | typeof VerificationStatus.APPROVED
        | typeof VerificationStatus.REJECTED;

    @ValidateIf(
        (dto: UpdateShelterVerificationDto) =>
            dto.verificationStatus === VerificationStatus.REJECTED ||
            dto.rejectionReason !== undefined,
    )
    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @Length(1, 500)
    rejectionReason?: string;
}