import { describe, expect, it } from 'vitest';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';

import { CreateCatDto } from './create-cat.dto.js';

describe('CreateCatDto', () => {
    const validData = {
        name: 'Luna',
        birthDate: '2024-06-15',
        isBirthDateEstimated: true,
        sex: 'FEMALE',
        size: 'MEDIUM',
        weight: 4.5,
        story: 'Luna busca una familia que le dé un hogar.',
        personality: ['AFFECTIONATE', 'CALM'],
        personalityNotes: 'Le gusta dormir cerca de las personas.',
        activityLevel: 'MEDIUM',
        isNeutered: 'YES',
        isVaccinated: 'YES',
        isDewormed: 'YES',
        hasMicrochip: 'UNKNOWN',
        hasSpecialNeeds: false,
        healthNotes: 'Buen estado de salud.',
        goodWithCats: 'YES',
        goodWithDogs: 'UNKNOWN',
        goodWithChildren: 'YES',
        intakeDate: '2026-12-01',
    };

    function validateData(data: Record<string, unknown>) {
        const dto = plainToInstance(CreateCatDto, data);

        const errors = validateSync(dto, {
            whitelist: true,
            forbidNonWhitelisted: true,
        });

        return { dto, errors };
    }

    it('should accept valid publication data', () => {
        const { errors } = validateData(validData);

        expect(errors).toHaveLength(0);
    });

    it('should trim text fields', () => {
        const { dto, errors } = validateData({
            ...validData,
            name: '  Luna  ',
            story: '  Busca un hogar.  ',
            personalityNotes: '  Es tranquila.  ',
            healthNotes: '  Buena salud.  ',
        });

        expect(errors).toHaveLength(0);
        expect(dto.name).toBe('Luna');
        expect(dto.story).toBe('Busca un hogar.');
        expect(dto.personalityNotes).toBe('Es tranquila.');
        expect(dto.healthNotes).toBe('Buena salud.');
    });

    it('should accept publication without optional fields', () => {
        const { errors } = validateData({
            name: 'Luna',
            birthDate: '2024-06-15',
            isBirthDateEstimated: true,
            sex: 'FEMALE',
            size: 'MEDIUM',
            story: 'Luna busca un hogar.',
            personality: ['CALM'],
            activityLevel: 'MEDIUM',
            hasSpecialNeeds: false,
            intakeDate: '2026-12-01',
        });

        expect(errors).toHaveLength(0);
    });

    it('should accept unknown health and compatibility information', () => {
        const { errors } = validateData({
            ...validData,
            sex: 'UNKNOWN',
            isNeutered: 'UNKNOWN',
            isVaccinated: 'UNKNOWN',
            isDewormed: 'UNKNOWN',
            hasMicrochip: 'UNKNOWN',
            goodWithCats: 'UNKNOWN',
            goodWithDogs: 'UNKNOWN',
            goodWithChildren: 'UNKNOWN',
        });

        expect(errors).toHaveLength(0);
    });

    it('should accept an empty personality list', () => {
        const { errors } = validateData({
            ...validData,
            personality: [],
        });

        expect(errors).toHaveLength(0);
    });

    const invalidFields: Array<[string, unknown]> = [
        ['name', undefined],
        ['name', ''],
        ['name', '   '],
        ['name', 123],
        ['name', 'a'.repeat(81)],
        ['birthDate', 'invalid-date'],
        ['birthDate', '2026-02-30'],
        ['birthDate', '2024-06-15T12:00:00Z'],
        ['isBirthDateEstimated', 'true'],
        ['sex', 'INVALID'],
        ['size', 'INVALID'],
        ['weight', 0],
        ['weight', -4],
        ['weight', '4.5'],
        ['weight', null],
        ['weight', NaN],
        ['weight', Infinity],
        ['story', ''],
        ['story', '   '],
        ['story', 'a'.repeat(2001)],
        ['personality', 'CALM'],
        ['personality', ['INVALID']],
        ['personality', ['CALM', 'CALM']],
        ['personalityNotes', 'a'.repeat(1001)],
        ['activityLevel', 'INVALID'],
        ['isNeutered', true],
        ['isVaccinated', 'INVALID'],
        ['isDewormed', 'INVALID'],
        ['hasMicrochip', 'INVALID'],
        ['hasSpecialNeeds', 'false'],
        ['healthNotes', 'a'.repeat(1001)],
        ['goodWithCats', 'INVALID'],
        ['goodWithDogs', 'INVALID'],
        ['goodWithChildren', 'INVALID'],
        ['intakeDate', 'invalid-date'],
    ];

    it.each(invalidFields)(
        'should reject invalid %s: %s',
        (field, value) => {
            const { errors } = validateData({
                ...validData,
                [field]: value,
            });

            expect(
                errors.some(error => error.property === field),
            ).toBe(true);
        },
    );

    const protectedFields = [
        ['id', 'another-cat-id'],
        ['shelterId', 'another-shelter-id'],
        ['status', 'ADOPTED'],
        ['photoUrl', 'https://example.com/cat.jpg'],
        ['adoptedAt', '2026-12-01'],
        ['createdAt', '2026-12-01'],
        ['updatedAt', '2026-12-01'],
    ] as const;

    it.each(protectedFields)(
        'should reject the protected field %s',
        (field, value) => {
            const { errors } = validateData({
                ...validData,
                [field]: value,
            });

            expect(
                errors.some(error => error.property === field),
            ).toBe(true);
        },
    );
});