import {
    getCompletedMonths,
    formatCatAge,
    getAgeCategory,
    formatWaitingTime,
    isPriorityCat,
    SENIOR_AGE_MONTHS,
    LONG_WAIT_MONTHS,
} from './cat-presentation';

describe('Cat presentation utilities', () => {
    const today = new Date('2026-12-30T12:00:00.000Z');

    // Completed months

    describe('getCompletedMonths', () => {
        it('should calculate completed months', () => {
            expect(
                getCompletedMonths('2026-04-15', today),
            ).toBe(8);
        });

        it('should not count an incomplete month', () => {
            expect(
                getCompletedMonths('2026-10-31', today),
            ).toBe(1);
        });

        it('should return zero for the same date', () => {
            expect(
                getCompletedMonths('2026-12-30', today),
            ).toBe(0);
        });

        it('should reject invalid dates', () => {
            expect(
                getCompletedMonths('invalid-date', today),
            ).toBeNull();
        });

        it('should reject future dates', () => {
            expect(
                getCompletedMonths('2027-01-01', today),
            ).toBeNull();
        });
    });

    // Age formatting

    describe('formatCatAge', () => {
        it.each([
            ['2026-12-15', 'Menos de un mes'],
            ['2026-11-30', '1 mes'],
            ['2026-04-15', '8 meses'],
            ['2025-12-30', '1 año'],
            ['2023-12-30', '3 años'],
            ['2019-12-30', '7 años'],
            ['invalid-date', 'Edad desconocida'],
            ['2027-01-01', 'Edad desconocida'],
        ])(
            'should format %s as %s',
            (birthDate, expected) => {
                expect(
                    formatCatAge(birthDate, today),
                ).toBe(expected);
            },
        );
    });

    // Age categories

    describe('getAgeCategory', () => {
        it.each([
            ['2026-12-15', 'Cachorro'],
            ['2026-01-30', 'Cachorro'],
            ['2025-12-31', 'Cachorro'],
            ['2025-12-30', 'Adulto'],
            ['2022-12-30', 'Adulto'],
            ['2019-12-31', 'Adulto'],
            ['2019-12-30', 'Sénior'],
            ['2016-12-30', 'Sénior'],
            ['invalid-date', 'Edad desconocida'],
            ['2027-01-01', 'Edad desconocida'],
        ])(
            'should classify %s as %s',
            (birthDate, expected) => {
                expect(
                    getAgeCategory(birthDate, today),
                ).toBe(expected);
            },
        );

        it('should update a kitten to adult after its first birthday', () => {
            const birthDate = '2026-04-15';

            expect(
                getAgeCategory(
                    birthDate,
                    new Date('2027-04-14T12:00:00Z'),
                ),
            ).toBe('Cachorro');

            expect(
                getAgeCategory(
                    birthDate,
                    new Date('2027-04-15T12:00:00Z'),
                ),
            ).toBe('Adulto');
        });

        it('should update an adult to senior after its seventh birthday', () => {
            const birthDate = '2020-06-15';

            expect(
                getAgeCategory(
                    birthDate,
                    new Date('2027-06-14T12:00:00Z'),
                ),
            ).toBe('Adulto');

            expect(
                getAgeCategory(
                    birthDate,
                    new Date('2027-06-15T12:00:00Z'),
                ),
            ).toBe('Sénior');
        });
    });

    // Waiting time

    describe('formatWaitingTime', () => {
        it.each([
            ['2026-12-30', 'Ha llegado hoy'],
            ['2026-12-29', '1 día esperando'],
            ['2026-12-10', '20 días esperando'],
            ['2026-11-30', '1 mes esperando'],
            ['2026-06-30', '6 meses esperando'],
            ['2025-12-30', '12 meses esperando'],
            ['invalid-date', 'Tiempo de espera desconocido'],
            ['2027-01-01', 'Tiempo de espera desconocido'],
        ])(
            'should format waiting time from %s as %s',
            (intakeDate, expected) => {
                expect(
                    formatWaitingTime(intakeDate, today),
                ).toBe(expected);
            },
        );
    });

    // Adoption priority

    describe('isPriorityCat', () => {
        const regularCat = {
            birthDate: '2024-12-30',
            intakeDate: '2026-12-10',
            hasSpecialNeeds: false,
        };

        it('should use the configured priority thresholds', () => {
            expect(SENIOR_AGE_MONTHS).toBe(84);
            expect(LONG_WAIT_MONTHS).toBe(12);
        });

        it('should not prioritize a regular young adult cat', () => {
            expect(
                isPriorityCat(regularCat, today),
            ).toBe(false);
        });

        it('should prioritize cats with special needs', () => {
            expect(
                isPriorityCat({
                    ...regularCat,
                    hasSpecialNeeds: true,
                }, today),
            ).toBe(true);
        });

        it('should prioritize senior cats', () => {
            expect(
                isPriorityCat({
                    ...regularCat,
                    birthDate: '2019-12-30',
                }, today),
            ).toBe(true);
        });

        it('should not prioritize a cat before its seventh birthday', () => {
            expect(
                isPriorityCat({
                    ...regularCat,
                    birthDate: '2019-12-31',
                }, today),
            ).toBe(false);
        });

        it('should prioritize cats waiting for at least twelve months', () => {
            expect(
                isPriorityCat({
                    ...regularCat,
                    intakeDate: '2025-12-30',
                }, today),
            ).toBe(true);
        });

        it('should not prioritize cats waiting for less than twelve months', () => {
            expect(
                isPriorityCat({
                    ...regularCat,
                    intakeDate: '2025-12-31',
                }, today),
            ).toBe(false);
        });

        it('should update priority automatically after twelve months', () => {
            const cat = {
                birthDate: '2024-04-15',
                intakeDate: '2026-12-10',
                hasSpecialNeeds: false,
            };

            expect(
                isPriorityCat(
                    cat,
                    new Date('2027-12-09T12:00:00Z'),
                ),
            ).toBe(false);

            expect(
                isPriorityCat(
                    cat,
                    new Date('2027-12-10T12:00:00Z'),
                ),
            ).toBe(true);
        });

        it('should ignore invalid dates when no other priority applies', () => {
            expect(
                isPriorityCat({
                    birthDate: 'invalid-date',
                    intakeDate: 'invalid-date',
                    hasSpecialNeeds: false,
                }, today),
            ).toBe(false);
        });

        it('should prioritize special needs even when dates are invalid', () => {
            expect(
                isPriorityCat({
                    birthDate: 'invalid-date',
                    intakeDate: 'invalid-date',
                    hasSpecialNeeds: true,
                }, today),
            ).toBe(true);
        });
    });
});