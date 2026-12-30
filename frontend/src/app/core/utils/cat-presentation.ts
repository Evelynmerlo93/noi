export const SENIOR_AGE_MONTHS = 84;
export const LONG_WAIT_MONTHS = 12;

interface CatPriorityData {
    birthDate: string;
    intakeDate: string;
    hasSpecialNeeds: boolean;
}

export function getCompletedMonths(
    date: string,
    today = new Date(),
): number | null {
    const start = new Date(date);

    if (Number.isNaN(start.getTime()) || start > today) {
        return null;
    }

    let months =
        (today.getUTCFullYear() - start.getUTCFullYear()) * 12 +
        today.getUTCMonth() -
        start.getUTCMonth();

    if (today.getUTCDate() < start.getUTCDate()) {
        months--;
    }

    return months;
}

export function formatCatAge(
    birthDate: string,
    today = new Date(),
): string {
    const months = getCompletedMonths(birthDate, today);

    if (months === null) {
        return 'Edad desconocida';
    }

    if (months < 1) {
        return 'Menos de un mes';
    }

    if (months < 12) {
        return months === 1 ? '1 mes' : `${months} meses`;
    }

    const years = Math.floor(months / 12);

    return years === 1 ? '1 año' : `${years} años`;
}

export function getAgeCategory(
    birthDate: string,
    today = new Date(),
): string {
    const months = getCompletedMonths(birthDate, today);

    if (months === null) {
        return 'Edad desconocida';
    }

    if (months < 12) {
        return 'Cachorro';
    }

    if (months < SENIOR_AGE_MONTHS) {
        return 'Adulto';
    }

    return 'Sénior';
}

export function formatWaitingTime(
    intakeDate: string,
    today = new Date(),
): string {
    const months = getCompletedMonths(intakeDate, today);

    if (months === null) {
        return 'Tiempo de espera desconocido';
    }

    if (months >= 1) {
        return months === 1
            ? '1 mes esperando'
            : `${months} meses esperando`;
    }

    const intake = new Date(intakeDate);

    const start = Date.UTC(
        intake.getUTCFullYear(),
        intake.getUTCMonth(),
        intake.getUTCDate(),
    );

    const end = Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate(),
    );

    const days = Math.floor(
        (end - start) / 86_400_000,
    );

    if (days === 0) {
        return 'Ha llegado hoy';
    }

    return days === 1
        ? '1 día esperando'
        : `${days} días esperando`;
}

export function isPriorityCat(
    cat: CatPriorityData,
    today = new Date(),
): boolean {
    const age = getCompletedMonths(
        cat.birthDate,
        today,
    );

    const waiting = getCompletedMonths(
        cat.intakeDate,
        today,
    );

    return (
        cat.hasSpecialNeeds ||
        (age !== null && age >= SENIOR_AGE_MONTHS) ||
        (waiting !== null && waiting >= LONG_WAIT_MONTHS)
    );
}