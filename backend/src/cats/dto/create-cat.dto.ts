import { Transform } from 'class-transformer';

import {
    ArrayUnique,
    IsArray,
    IsBoolean,
    IsDateString,
    IsEnum,
    IsNotEmpty,
    IsNumber,
    IsString,
    Matches,
    MaxLength,
    Min,
    ValidateIf,
} from 'class-validator';

import {
    ActivityLevel,
    CatSex,
    CatSize,
    Compatibility,
    HealthStatus,
    Personality,
} from '../../generated/prisma/enums.js';

export class CreateCatDto {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(80)
    name!: string;

    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    birthDate!: string;

    @IsBoolean()
    isBirthDateEstimated!: boolean;

    @IsEnum(CatSex)
    sex!: CatSex;

    @IsEnum(CatSize)
    size!: CatSize;

    @ValidateIf((_, value) => value !== undefined)
    @IsNumber({
        allowNaN: false,
        allowInfinity: false,
    })
    @Min(0.01)
    weight?: number;

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(2000)
    story!: string;

    @IsArray()
    @ArrayUnique()
    @IsEnum(Personality, { each: true })
    personality!: Personality[];

    @ValidateIf((_, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @MaxLength(1000)
    personalityNotes?: string;

    @IsEnum(ActivityLevel)
    activityLevel!: ActivityLevel;

    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(HealthStatus)
    isNeutered?: HealthStatus;

    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(HealthStatus)
    isVaccinated?: HealthStatus;

    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(HealthStatus)
    isDewormed?: HealthStatus;

    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(HealthStatus)
    hasMicrochip?: HealthStatus;

    @IsBoolean()
    hasSpecialNeeds!: boolean;

    @ValidateIf((_, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @MaxLength(1000)
    healthNotes?: string;

    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(Compatibility)
    goodWithCats?: Compatibility;

    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(Compatibility)
    goodWithDogs?: Compatibility;

    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(Compatibility)
    goodWithChildren?: Compatibility;

    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    intakeDate!: string;
}