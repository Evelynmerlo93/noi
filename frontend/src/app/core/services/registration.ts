import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { AuthService } from './auth';
import { SessionService } from './session';
import type { ShelterSummary, UserProfile } from './profile';
import { environment } from '../../../environments/environment';

// Shared registration data

interface RegistrationData {
    firstName: string;
    lastName: string;
    locality: string;
    email: string;
    password: string;
    acceptTerms: boolean;
}

// Account-specific registration data

export type RegisterAdopterData = RegistrationData;

export interface RegisterShelterData extends RegistrationData {
    shelterName: string;
    nif: string;
    registrationNumber: string;
    contactEmail: string;
    contactPhone: string;
    shelterLocality: string;
    website?: string;
    publicAddress?: string;
}

// Account profiles

export interface AdopterProfile extends UserProfile {
    role: 'ADOPTER';
}

export interface ShelterProfile extends UserProfile {
    role: 'SHELTER';
    shelter: ShelterSummary;
}

// Registration result

export type EmailVerificationStatus =
    | 'sent'
    | 'already-verified'
    | 'failed';

export interface RegistrationResult<
    TProfile extends UserProfile = AdopterProfile,
> {
    profile: TProfile;
    verificationStatus: EmailVerificationStatus;
}

// API payloads do not contain authentication credentials

type AdopterRegistrationPayload = Omit<
    RegisterAdopterData,
    'email' | 'password'
>;

type ShelterRegistrationPayload = Omit<
    RegisterShelterData,
    'email' | 'password'
>;

type RegistrationEndpoint = 'adopter' | 'shelter';

@Injectable({
    providedIn: 'root',
})
export class RegistrationService {
    private readonly authService = inject(AuthService);
    private readonly sessionService = inject(SessionService);
    private readonly http = inject(HttpClient);

    private readonly apiUrl = environment.apiUrl.replace(/\/+$/, '');

    registerAdopter(
        data: RegisterAdopterData,
    ): Promise<RegistrationResult<AdopterProfile>> {
        return this.register<AdopterProfile>(
            data,
            'adopter',
            this.createProfilePayload(data),
        );
    }

    registerShelter(
        data: RegisterShelterData,
    ): Promise<RegistrationResult<ShelterProfile>> {
        return this.register<ShelterProfile>(
            data,
            'shelter',
            {
                ...this.createProfilePayload(data),
                shelterName: data.shelterName.trim(),
                nif: data.nif.trim().toUpperCase(),
                registrationNumber: data.registrationNumber.trim(),
                contactEmail: data.contactEmail.trim().toLowerCase(),
                contactPhone: data.contactPhone.trim(),
                shelterLocality: data.shelterLocality.trim(),
                website: data.website?.trim() || undefined,
                publicAddress: data.publicAddress?.trim() || undefined,
            },
        );
    }

    private createProfilePayload(
        data: RegistrationData,
    ): AdopterRegistrationPayload {
        return {
            firstName: data.firstName.trim(),
            lastName: data.lastName.trim(),
            locality: data.locality.trim(),
            acceptTerms: data.acceptTerms,
        };
    }

    private async register<TProfile extends UserProfile>(
        data: RegistrationData,
        endpoint: RegistrationEndpoint,
        payload: AdopterRegistrationPayload | ShelterRegistrationPayload,
    ): Promise<RegistrationResult<TProfile>> {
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
            this.http.post<TProfile>(
                `${this.apiUrl}/auth/register/${endpoint}`,
                payload,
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