import {
    BadRequestException,
    ValidationPipe,
} from '@nestjs/common';

import { RegisterAdopterDto } from './register-adopter.dto.js';

describe('RegisterAdopterDto', () => {
    const validData = {
        firstName: 'Test',
        lastName: 'Adopter',
        locality: 'Barcelona',
        acceptTerms: true,
    };

    const pipe = new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
    });

    function validateRegistration(data: unknown) {
        return pipe.transform(data, {
            type: 'body',
            metatype: RegisterAdopterDto,
        });
    }

    it('should accept valid registration data and trim whitespace', async () => {
        const result = await validateRegistration({
            firstName: ' Test ',
            lastName: ' Adopter ',
            locality: ' Barcelona ',
            acceptTerms: true,
        });

        expect(result).toBeInstanceOf(RegisterAdopterDto);
        expect(result).toMatchObject(validData);
    });

    it.each([
        { firstName: '' },
        { lastName: '   ' },
        { locality: '   ' },
        { firstName: 123 },
        { lastName: 123 },
        { locality: 123 },
        { firstName: 'a'.repeat(81) },
        { lastName: 'a'.repeat(81) },
        { locality: 'a'.repeat(101) },
        { firstName: undefined },
        { acceptTerms: false },
        { acceptTerms: 'true' },
        { role: 'ADMIN' },
    ])(
        'should reject invalid registration data: %j',
        async (invalidData) => {
            await expect(
                validateRegistration({
                    ...validData,
                    ...invalidData,
                }),
            ).rejects.toBeInstanceOf(BadRequestException);
        },
    );
});