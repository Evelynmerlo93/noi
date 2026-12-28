import { Transform } from 'class-transformer';
import {
    Equals,
    IsEmail,
    IsOptional,
    IsString,
    IsUrl,
    Length,
    Matches,
    MaxLength,
} from 'class-validator';

export class RegisterShelterDto {
    // Representative information

    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @Length(1, 80)
    firstName!: string;

    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @Length(1, 80)
    lastName!: string;

    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @Length(1, 100)
    locality!: string;

    // Shelter information

    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @Length(1, 150)
    shelterName!: string;

    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string'
            ? value.trim().toUpperCase()
            : value,
    )
    @IsString()
    @Matches(/^[A-Z0-9]{9}$/)
    nif!: string;

    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @Length(1, 80)
    registrationNumber!: string;

    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string'
            ? value.trim().toLowerCase()
            : value,
    )
    @IsEmail()
    @MaxLength(254)
    contactEmail!: string;

    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @Matches(/^\+?[0-9](?:[ -]?[0-9]){6,14}$/)
    contactPhone!: string;

    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @Length(1, 100)
    shelterLocality!: string;

    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string'
            ? value.trim() || undefined
            : value,
    )
    @IsOptional()
    @IsUrl({
        protocols: ['http', 'https'],
        require_protocol: true,
    })
    @MaxLength(255)
    website?: string;

    @Transform(({ value }: { value: unknown }) =>
        typeof value === 'string'
            ? value.trim() || undefined
            : value,
    )
    @IsOptional()
    @IsString()
    @Length(1, 200)
    publicAddress?: string;

    @Equals(true)
    acceptTerms!: boolean;
}