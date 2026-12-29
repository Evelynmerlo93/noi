import type {
    CatSex,
    CatSize,
    Personality,
    ActivityLevel,
} from './cat-publication';

export interface CatalogueShelter {
    id: string;
    name: string;
    locality: string;
}

export interface CatalogueCat {
    id: string;
    name: string;
    birthDate: string;
    isBirthDateEstimated: boolean;
    sex: CatSex;
    size: CatSize;
    photoUrl: string;
    personality: Personality[];
    activityLevel: ActivityLevel;
    hasSpecialNeeds: boolean;
    intakeDate: string;
    shelter: CatalogueShelter;
}