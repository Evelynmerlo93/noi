import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import type { ShelterSummary } from './profile';
import { environment } from '../../../environments/environment';

export interface ShelterRepresentative {
    firstName: string;
    lastName: string;
    email: string;
    locality: string;
}

export interface ShelterVerificationRecord extends ShelterSummary {
    registrationNumber: string;
    contactEmail: string;
    contactPhone: string;
    locality: string;
    website: string | null;
    publicAddress: string | null;
    rejectionReason: string | null;
    createdAt: string;
    updatedAt: string;
    user: ShelterRepresentative;
}

export type ShelterVerificationDecision =
    | {
        verificationStatus: 'APPROVED';
    }
    | {
        verificationStatus: 'REJECTED';
        rejectionReason: string;
    };

@Injectable({
    providedIn: 'root',
})
export class ShelterVerificationService {
    private readonly http = inject(HttpClient);

    private readonly apiUrl = environment.apiUrl.replace(/\/+$/, '');

    getPending(): Promise<ShelterVerificationRecord[]> {
        return firstValueFrom(
            this.http.get<ShelterVerificationRecord[]>(
                `${this.apiUrl}/admin/shelters/pending`,
            ),
        );
    }

    updateVerification(
        shelterId: string,
        decision: ShelterVerificationDecision,
    ): Promise<ShelterVerificationRecord> {
        return firstValueFrom(
            this.http.patch<ShelterVerificationRecord>(
                `${this.apiUrl}/admin/shelters/${encodeURIComponent(shelterId)}/verification`,
                decision,
            ),
        );
    }
}