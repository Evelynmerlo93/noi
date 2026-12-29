import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import type { User } from 'firebase/auth';

import { environment } from '../../../environments/environment';

export type UserRole = 'ADOPTER' | 'SHELTER' | 'ADMIN';

export type ShelterVerificationStatus =
    | 'PENDING'
    | 'APPROVED'
    | 'REJECTED';

export interface ShelterSummary {
    id: string;
    name: string;
    nif: string;
    verificationStatus: ShelterVerificationStatus;
    rejectionReason?: string | null;
}

export interface UserProfile {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    locality: string;
    role: UserRole;
    createdAt: string;
    updatedAt: string;
    shelter?: ShelterSummary | null;
}

@Injectable({
    providedIn: 'root',
})
export class ProfileService {
    private readonly http = inject(HttpClient);

    private readonly apiUrl = environment.apiUrl.replace(/\/+$/, '');

    async getProfile(user: User): Promise<UserProfile> {
        const token = await user.getIdToken();

        return firstValueFrom(
            this.http.get<UserProfile>(
                `${this.apiUrl}/auth/profile`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            ),
        );
    }
}