import { Transform } from 'class-transformer';
import { Equals, IsString, Length } from 'class-validator';

export class RegisterAdopterDto {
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

    @Equals(true)
    acceptTerms!: boolean;
}