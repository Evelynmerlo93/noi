import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';

import { RegisterShelterDto } from './register-shelter.dto.js';

describe('RegisterShelterDto', () => {
    const validData = {
        firstName: 'Ana',
        lastName: 'Garcia',
        locality: 'Barcelona',
        shelterName: 'Protectora de prueba',
        nif: 'G12345678',
        registrationNumber: 'REG-001',
        contactEmail: 'shelter@example.com',
        contactPhone: '+34600123456',
        shelterLocality: 'Badalona',
        website: 'https://example.com',
        publicAddress: 'Calle de prueba 10',
        acceptTerms: true,
    };

    function createDto(data: Record<string, unknown> = {}) {
        return plainToInstance(RegisterShelterDto, {
            ...validData,
            ...data,
        });
    }

    it('should accept valid shelter registration data', async () => {
        const errors = await validate(createDto());

        expect(errors).toHaveLength(0);
    });

    it('should normalize registration data', async () => {
        const dto = createDto({
            firstName: '  Ana  ',
            shelterName: '  Protectora de prueba  ',
            nif: '  g12345678  ',
            contactEmail: '  SHELTER@EXAMPLE.COM  ',
        });

        const errors = await validate(dto);

        expect(errors).toHaveLength(0);
        expect(dto.firstName).toBe('Ana');
        expect(dto.shelterName).toBe('Protectora de prueba');
        expect(dto.nif).toBe('G12345678');
        expect(dto.contactEmail).toBe('shelter@example.com');
    });

    it.each([
        ['firstName', ''],
        ['lastName', '   '],
        ['locality', ''],
        ['shelterName', ''],
        ['nif', 'INVALID'],
        ['registrationNumber', ''],
        ['contactEmail', 'invalid-email'],
        ['contactPhone', 'invalid-phone'],
        ['shelterLocality', ''],
        ['website', 'invalid-website'],
        ['acceptTerms', false],
        ['acceptTerms', 'true'],
    ])(
        'should reject an invalid %s',
        async (field, value) => {
            const dto = createDto({
                [field]: value,
            });

            const errors = await validate(dto);

            expect(
                errors.some((error) => error.property === field),
            ).toBe(true);
        },
    );

    it('should accept omitted optional fields', async () => {
        const dto = createDto({
            website: undefined,
            publicAddress: undefined,
        });

        const errors = await validate(dto);

        expect(errors).toHaveLength(0);
    });

    it('should normalize empty optional fields', async () => {
        const dto = createDto({
            website: '   ',
            publicAddress: '',
        });

        const errors = await validate(dto);

        expect(errors).toHaveLength(0);
        expect(dto.website).toBeUndefined();
        expect(dto.publicAddress).toBeUndefined();
    });

    it.each([
        ['role', 'ADMIN'],
        ['verificationStatus', 'APPROVED'],
        ['firebaseUid', 'another-user'],
        ['email', 'another@example.com'],
        ['password', 'UnexpectedPassword123!'],
        ['userId', 'another-profile'],
    ])(
        'should reject the forbidden field %s',
        async (field, value) => {
            const dto = createDto({
                [field]: value,
            });

            const errors = await validate(dto, {
                whitelist: true,
                forbidNonWhitelisted: true,
            });

            expect(
                errors.some((error) => error.property === field),
            ).toBe(true);
        },
    );

    it('should reject missing required data', async () => {
        const dto = plainToInstance(
            RegisterShelterDto,
            {},
        );

        const errors = await validate(dto);

        expect(errors.length).toBeGreaterThan(0);
    });
});