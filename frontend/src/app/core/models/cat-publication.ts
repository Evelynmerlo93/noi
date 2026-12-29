export type CatSex = 'MALE' | 'FEMALE' | 'UNKNOWN';

export type CatSize = 'SMALL' | 'MEDIUM' | 'LARGE';

export type CatStatus =
    | 'AVAILABLE'
    | 'IN_PROCESS'
    | 'ADOPTED';

export type HealthStatus = 'YES' | 'NO' | 'UNKNOWN';

export type Compatibility = 'YES' | 'NO' | 'UNKNOWN';

export type ActivityLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type Personality =
    | 'AFFECTIONATE'
    | 'CALM'
    | 'PLAYFUL'
    | 'INDEPENDENT'
    | 'SHY'
    | 'SOCIABLE'
    | 'CURIOUS'
    | 'ACTIVE';

export interface CatPublicationData {
    name: string;
    birthDate: string;
    isBirthDateEstimated: boolean;
    sex: CatSex;
    size: CatSize;
    weight?: number;
    story: string;
    personality: Personality[];
    personalityNotes?: string;
    activityLevel: ActivityLevel;
    isNeutered?: HealthStatus;
    isVaccinated?: HealthStatus;
    isDewormed?: HealthStatus;
    hasMicrochip?: HealthStatus;
    hasSpecialNeeds: boolean;
    healthNotes?: string;
    goodWithCats?: Compatibility;
    goodWithDogs?: Compatibility;
    goodWithChildren?: Compatibility;
    intakeDate: string;
}

export interface CatPublicationResult {
    id: string;
    shelterId: string;
    name: string;
    photoUrl: string;
    status: CatStatus;
}