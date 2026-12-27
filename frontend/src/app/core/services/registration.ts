import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { AuthService } from './auth';
import { SessionService } from './session';
import { environment } from '../../../environments/environment';

export interface RegisterAdopterData {
    firstName: string;
    lastName: string;
    locality: string;
    email: string;
    password: string;
    acceptTerms: boolean;
}

export interface AdopterProfile {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    locality: string;
    role: 'ADOPTER';
    createdAt: string;
    updatedAt: string;
}

export interface RegistrationResult {
    profile: AdopterProfile;
    verificationStatus: 'sent' | 'already-verified' | 'failed';
}

@Injectable({
    providedIn: 'root',
})
export class RegistrationService {
    private readonly authService = inject(AuthService);
    private readonly sessionService = inject(SessionService);
    private readonly http = inject(HttpClient);

    private readonly apiUrl = environment.apiUrl.replace(/\/+$/, '');

    async registerAdopter(
        data: RegisterAdopterData,
    ): Promise<RegistrationResult> {
        if (!data.acceptTerms) {
            throw new Error('Terms must be accepted');
        }

        if (this.authService.isInitializing()) {
            throw new Error('Authentication is initializing');
        }

        const email = data.email.trim().toLowerCase();
        const currentUser = this.authService.user();

        if (
            currentUser &&
            currentUser.email?.trim().toLowerCase() !== email
        ) {
            throw new Error('Another account is already authenticated');
        }

        const user = currentUser ??
            await this.authService.createAccount(email, data.password);

        const token = await user.getIdToken();

        const profile = await firstValueFrom(
            this.http.post<AdopterProfile>(
                `${this.apiUrl}/auth/register/adopter`,
                {
                    firstName: data.firstName.trim(),
                    lastName: data.lastName.trim(),
                    locality: data.locality.trim(),
                    acceptTerms: data.acceptTerms,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            ),
        );

        this.sessionService.acceptRegisteredProfile(
            user.uid,
            profile,
        );

        if (user.emailVerified) {
            return {
                profile,
                verificationStatus: 'already-verified',
            };
        }

        try {
            await this.authService.sendVerificationEmail(user);

            return {
                profile,
                verificationStatus: 'sent',
            };
        } catch {
            return {
                profile,
                verificationStatus: 'failed',
            };
        }
    }
}