import type {
    CatalogueCat,
} from './cat-catalogue';

import type {
    CatStatus,
    Compatibility,
    HealthStatus,
} from './cat-publication';

export interface CatDetailData extends CatalogueCat {
    weight: number | null;
    story: string;
    personalityNotes: string | null;
    isNeutered: HealthStatus;
    isVaccinated: HealthStatus;
    isDewormed: HealthStatus;
    hasMicrochip: HealthStatus;
    healthNotes: string | null;
    goodWithCats: Compatibility;
    goodWithDogs: Compatibility;
    goodWithChildren: Compatibility;
    status: CatStatus;
}