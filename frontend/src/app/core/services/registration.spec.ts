import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
    HttpTestingController,
    provideHttpClientTesting,
} from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { User } from 'firebase/auth';

import { AuthService } from './auth';
import { SessionService } from './session';
import {
    RegistrationService,
    type RegisterAdopterData,
    type AdopterProfile,
    type RegisterShelterData,
    type ShelterProfile,
} from './registration';
import { environment } from '../../../environments/environment';

describe('RegistrationService', () => {
    let service: RegistrationService;
    let httpTesting: HttpTestingController;

    const currentUser = signal<User | null>(null);
    const initializing = signal(false);

    const getIdToken = vi.fn();

    const mockUser = {
        uid: 'firebase-user-001',
        email: 'adopter@example.com',
        emailVerified: false,
        getIdToken,
    } as unknown as User;

    const authMock = {
        user: currentUser.asReadonly(),
        isInitializing: initializing.asReadonly(),
        createAccount: vi.fn(),
        sendVerificationEmail: vi.fn(),
    };

    const sessionMock = {
        acceptRegisteredProfile: vi.fn(),
    };

    const registrationData: RegisterAdopterData = {
        firstName: 'Evelyn',
        lastName: 'Merlo',
        locality: 'Barcelona',
        email: 'adopter@example.com',
        password: 'TestPassword123!',
        acceptTerms: true,
    };

    const profile: AdopterProfile = {
        id: 'database-user-001',
        firstName: 'Evelyn',
        lastName: 'Merlo',
        locality: 'Barcelona',
        email: 'adopter@example.com',
        role: 'ADOPTER',
        createdAt: '2026-12-23T12:00:00Z',
        updatedAt: '2026-12-23T12:00:00Z',
    };

    const apiUrl = environment.apiUrl.replace(/\/+$/, '');

    const url = `${apiUrl}/auth/register/adopter`;

    beforeEach(() => {
        vi.resetAllMocks();

        currentUser.set(null);
        initializing.set(false);

        getIdToken.mockResolvedValue('valid-id-token');
        authMock.createAccount.mockResolvedValue(mockUser);
        authMock.sendVerificationEmail.mockResolvedValue(undefined);

        TestBed.configureTestingModule({
            providers: [
                RegistrationService,
                provideHttpClient(),
                provideHttpClientTesting(),
                {
                    provide: AuthService,
                    useValue: authMock,
                },
                {
                    provide: SessionService,
                    useValue: sessionMock,
                },
            ],
        });

        service = TestBed.inject(RegistrationService);
        httpTesting = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTesting.verify();
    });

    // Adopter registration

    it('should register an adopter and send a verification email', async () => {
        const registration = service.registerAdopter(registrationData);

        const req = await vi.waitFor(() => httpTesting.expectOne(url));

        expect(authMock.createAccount)
            .toHaveBeenCalledExactlyOnceWith(
                registrationData.email,
                registrationData.password,
            );

        expect(req.request.method).toBe('POST');

        expect(req.request.headers.get('Authorization'))
            .toBe('Bearer valid-id-token');

        expect(req.request.body).toEqual({
            firstName: 'Evelyn',
            lastName: 'Merlo',
            locality: 'Barcelona',
            acceptTerms: true,
        });

        expect(authMock.sendVerificationEmail).not.toHaveBeenCalled();

        req.flush(profile);

        await expect(registration).resolves.toEqual({
            profile,
            verificationStatus: 'sent',
        });

        expect(authMock.sendVerificationEmail)
            .toHaveBeenCalledExactlyOnceWith(mockUser);
    });

    it('should normalize and trim registration data', async () => {
        const registration = service.registerAdopter({
            ...registrationData,
            firstName: ' Evelyn ',
            lastName: ' Merlo ',
            locality: ' Barcelona ',
            email: ' ADOPTER@example.com ',
        });

        const req = await vi.waitFor(() => httpTesting.expectOne(url));

        expect(authMock.createAccount)
            .toHaveBeenCalledExactlyOnceWith(
                'adopter@example.com',
                registrationData.password,
            );

        expect(req.request.body).toEqual({
            firstName: 'Evelyn',
            lastName: 'Merlo',
            locality: 'Barcelona',
            acceptTerms: true,
        });

        req.flush(profile);

        await registration;
    });

    it('should reuse an authenticated account with the same email', async () => {
        currentUser.set(mockUser);

        const registration = service.registerAdopter(registrationData);
        const req = await vi.waitFor(() => httpTesting.expectOne(url));

        expect(authMock.createAccount).not.toHaveBeenCalled();

        req.flush(profile);

        await expect(registration).resolves.toEqual({
            profile,
            verificationStatus: 'sent',
        });
    });

    it('should reject registration when another account is authenticated', async () => {
        currentUser.set({
            ...mockUser,
            email: 'another@example.com',
        } as User);

        await expect(
            service.registerAdopter(registrationData),
        ).rejects.toThrow('Another account is already authenticated');

        expect(authMock.createAccount).not.toHaveBeenCalled();
        httpTesting.expectNone(url);
    });

    it('should reject registration when terms are not accepted', async () => {
        await expect(
            service.registerAdopter({
                ...registrationData,
                acceptTerms: false,
            }),
        ).rejects.toThrow('Terms must be accepted');

        expect(authMock.createAccount).not.toHaveBeenCalled();
        httpTesting.expectNone(url);
    });

    it('should reject registration while authentication is initializing', async () => {
        initializing.set(true);

        await expect(
            service.registerAdopter(registrationData),
        ).rejects.toThrow('Authentication is initializing');

        expect(authMock.createAccount).not.toHaveBeenCalled();
        httpTesting.expectNone(url);
    });

    it('should propagate Firebase account creation errors', async () => {
        const error = new Error('Account creation failed');

        authMock.createAccount.mockRejectedValue(error);

        await expect(
            service.registerAdopter(registrationData),
        ).rejects.toBe(error);

        httpTesting.expectNone(url);
        expect(authMock.sendVerificationEmail).not.toHaveBeenCalled();
    });

    it('should propagate ID token errors', async () => {
        const error = new Error('Token unavailable');

        getIdToken.mockRejectedValue(error);

        await expect(
            service.registerAdopter(registrationData),
        ).rejects.toBe(error);

        httpTesting.expectNone(url);
        expect(authMock.sendVerificationEmail).not.toHaveBeenCalled();
    });

    it('should allow a retry after a backend registration error', async () => {
        const firstRegistration =
            service.registerAdopter(registrationData);

        const rejection = expect(firstRegistration)
            .rejects.toMatchObject({ status: 500 });

        const firstRequest = await vi.waitFor(
            () => httpTesting.expectOne(url),
        );

        firstRequest.flush(
            { message: 'Registration failed' },
            { status: 500, statusText: 'Internal Server Error' },
        );

        await rejection;

        expect(authMock.sendVerificationEmail).not.toHaveBeenCalled();
        expect(sessionMock.acceptRegisteredProfile).not.toHaveBeenCalled();

        currentUser.set(mockUser);

        const retry = service.registerAdopter(registrationData);
        const retryRequest = await vi.waitFor(
            () => httpTesting.expectOne(url),
        );

        retryRequest.flush(profile);

        await expect(retry).resolves.toEqual({
            profile,
            verificationStatus: 'sent',
        });

        expect(authMock.createAccount).toHaveBeenCalledTimes(1);

        expect(sessionMock.acceptRegisteredProfile)
            .toHaveBeenCalledExactlyOnceWith(mockUser.uid, profile);
    });

    it('should not send verification emails to verified users', async () => {
        currentUser.set({
            ...mockUser,
            emailVerified: true,
        } as User);

        const registration = service.registerAdopter(registrationData);
        const req = await vi.waitFor(() => httpTesting.expectOne(url));

        req.flush(profile);

        await expect(registration).resolves.toEqual({
            profile,
            verificationStatus: 'already-verified',
        });

        expect(authMock.sendVerificationEmail).not.toHaveBeenCalled();

        expect(sessionMock.acceptRegisteredProfile)
            .toHaveBeenCalledExactlyOnceWith(mockUser.uid, profile);
    });

    it('should preserve the registered profile if email verification fails', async () => {
        authMock.sendVerificationEmail.mockRejectedValue(
            new Error('Verification failed'),
        );

        const registration = service.registerAdopter(registrationData);
        const req = await vi.waitFor(() => httpTesting.expectOne(url));

        req.flush(profile);

        await expect(registration).resolves.toEqual({
            profile,
            verificationStatus: 'failed',
        });

        expect(sessionMock.acceptRegisteredProfile)
            .toHaveBeenCalledExactlyOnceWith(mockUser.uid, profile);
    });

    it('should synchronize the session after the backend saves the profile', async () => {
        const registration = service.registerAdopter(registrationData);

        const req = await vi.waitFor(() => httpTesting.expectOne(url));

        expect(sessionMock.acceptRegisteredProfile)
            .not.toHaveBeenCalled();

        req.flush(profile);

        await registration;

        expect(sessionMock.acceptRegisteredProfile)
            .toHaveBeenCalledExactlyOnceWith(mockUser.uid, profile);
    });

    it('should not synchronize the session when profile creation fails', async () => {
        const registration = service.registerAdopter(registrationData);

        const rejection = expect(registration)
            .rejects.toMatchObject({ status: 500 });

        const req = await vi.waitFor(() => httpTesting.expectOne(url));

        req.flush(
            { message: 'Database error' },
            { status: 500, statusText: 'Internal Server Error' },
        );

        await rejection;

        expect(sessionMock.acceptRegisteredProfile)
            .not.toHaveBeenCalled();

        expect(authMock.sendVerificationEmail)
            .not.toHaveBeenCalled();
    });

    // Shelter registration

    describe('registerShelter', () => {
        const shelterUrl = `${apiUrl}/auth/register/shelter`;

        const mockShelterUser = {
            ...mockUser,
            uid: 'firebase-shelter-001',
            email: 'shelter@example.com',
        } as User;

        const shelterData: RegisterShelterData = {
            firstName: 'Ana',
            lastName: 'Garcia',
            locality: 'Barcelona',
            email: 'shelter@example.com',
            password: 'TestPassword123!',
            acceptTerms: true,
            shelterName: 'Protectora de prueba',
            nif: 'G12345678',
            registrationNumber: 'REG-001',
            contactEmail: 'contact@example.com',
            contactPhone: '+34600123456',
            shelterLocality: 'Badalona',
            website: 'https://example.com',
            publicAddress: 'Calle de prueba 10',
        };

        const shelterProfile: ShelterProfile = {
            ...profile,
            id: 'database-user-002',
            firstName: shelterData.firstName,
            lastName: shelterData.lastName,
            locality: shelterData.locality,
            email: shelterData.email,
            role: 'SHELTER',
            shelter: {
                id: 'database-shelter-001',
                name: shelterData.shelterName,
                nif: shelterData.nif,
                verificationStatus: 'PENDING',
            },
        };

        beforeEach(() => {
            authMock.createAccount.mockResolvedValue(mockShelterUser);
        });

        it('should register a shelter using normalized data without sending credentials to the API', async () => {
            const registration = service.registerShelter({
                ...shelterData,
                firstName: ' Ana ',
                shelterName: ' Protectora de prueba ',
                email: ' SHELTER@EXAMPLE.COM ',
                nif: ' g12345678 ',
                contactEmail: ' CONTACT@EXAMPLE.COM ',
            });

            const req = await vi.waitFor(
                () => httpTesting.expectOne(shelterUrl),
            );

            expect(authMock.createAccount)
                .toHaveBeenCalledExactlyOnceWith(
                    shelterData.email,
                    shelterData.password,
                );

            expect(req.request.method).toBe('POST');

            expect(req.request.headers.get('Authorization'))
                .toBe('Bearer valid-id-token');

            expect(req.request.body).toEqual({
                firstName: shelterData.firstName,
                lastName: shelterData.lastName,
                locality: shelterData.locality,
                acceptTerms: true,
                shelterName: shelterData.shelterName,
                nif: shelterData.nif,
                registrationNumber: shelterData.registrationNumber,
                contactEmail: shelterData.contactEmail,
                contactPhone: shelterData.contactPhone,
                shelterLocality: shelterData.shelterLocality,
                website: shelterData.website,
                publicAddress: shelterData.publicAddress,
            });

            expect(req.request.body).not.toHaveProperty('password');
            expect(req.request.body).not.toHaveProperty('email');
            expect(req.request.body).not.toHaveProperty('role');
            expect(req.request.body).not.toHaveProperty(
                'verificationStatus',
            );

            expect(sessionMock.acceptRegisteredProfile)
                .not.toHaveBeenCalled();

            expect(authMock.sendVerificationEmail)
                .not.toHaveBeenCalled();

            req.flush(shelterProfile);

            await expect(registration).resolves.toEqual({
                profile: shelterProfile,
                verificationStatus: 'sent',
            });

            expect(sessionMock.acceptRegisteredProfile)
                .toHaveBeenCalledExactlyOnceWith(
                    mockShelterUser.uid,
                    shelterProfile,
                );

            expect(authMock.sendVerificationEmail)
                .toHaveBeenCalledExactlyOnceWith(mockShelterUser);
        });

        it('should reuse an authenticated shelter account', async () => {
            currentUser.set(mockShelterUser);

            const registration = service.registerShelter(shelterData);

            const req = await vi.waitFor(
                () => httpTesting.expectOne(shelterUrl),
            );

            expect(authMock.createAccount).not.toHaveBeenCalled();

            req.flush(shelterProfile);

            await expect(registration).resolves.toEqual({
                profile: shelterProfile,
                verificationStatus: 'sent',
            });
        });

        it('should not resend verification to an already verified account', async () => {
            currentUser.set({
                ...mockShelterUser,
                emailVerified: true,
            } as User);

            const registration = service.registerShelter(shelterData);

            const req = await vi.waitFor(
                () => httpTesting.expectOne(shelterUrl),
            );

            req.flush(shelterProfile);

            await expect(registration).resolves.toEqual({
                profile: shelterProfile,
                verificationStatus: 'already-verified',
            });

            expect(authMock.sendVerificationEmail)
                .not.toHaveBeenCalled();
        });

        it('should preserve the shelter profile when email verification fails', async () => {
            authMock.sendVerificationEmail.mockRejectedValue(
                new Error('Verification failed'),
            );

            const registration = service.registerShelter(shelterData);

            const req = await vi.waitFor(
                () => httpTesting.expectOne(shelterUrl),
            );

            req.flush(shelterProfile);

            await expect(registration).resolves.toEqual({
                profile: shelterProfile,
                verificationStatus: 'failed',
            });

            expect(sessionMock.acceptRegisteredProfile)
                .toHaveBeenCalledExactlyOnceWith(
                    mockShelterUser.uid,
                    shelterProfile,
                );
        });

        it('should allow retrying after a backend registration error', async () => {
            const registration = service.registerShelter(shelterData);

            const rejection = expect(registration)
                .rejects.toMatchObject({ status: 500 });

            const req = await vi.waitFor(
                () => httpTesting.expectOne(shelterUrl),
            );

            req.flush(
                { message: 'Registration failed' },
                {
                    status: 500,
                    statusText: 'Internal Server Error',
                },
            );

            await rejection;

            expect(sessionMock.acceptRegisteredProfile)
                .not.toHaveBeenCalled();

            expect(authMock.sendVerificationEmail)
                .not.toHaveBeenCalled();

            currentUser.set(mockShelterUser);

            const retry = service.registerShelter(shelterData);

            const retryRequest = await vi.waitFor(
                () => httpTesting.expectOne(shelterUrl),
            );

            retryRequest.flush(shelterProfile);

            await expect(retry).resolves.toEqual({
                profile: shelterProfile,
                verificationStatus: 'sent',
            });

            expect(authMock.createAccount).toHaveBeenCalledTimes(1);

            expect(sessionMock.acceptRegisteredProfile)
                .toHaveBeenCalledExactlyOnceWith(
                    mockShelterUser.uid,
                    shelterProfile,
                );
        });

        it('should reject shelter registration without accepting terms', async () => {
            await expect(
                service.registerShelter({
                    ...shelterData,
                    acceptTerms: false,
                }),
            ).rejects.toThrow('Terms must be accepted');

            expect(authMock.createAccount).not.toHaveBeenCalled();
            httpTesting.expectNone(shelterUrl);
        });

        it('should reject shelter registration when another account is authenticated', async () => {
            currentUser.set(mockUser);

            await expect(
                service.registerShelter(shelterData),
            ).rejects.toThrow(
                'Another account is already authenticated',
            );

            expect(authMock.createAccount).not.toHaveBeenCalled();
            httpTesting.expectNone(shelterUrl);
        });

        it('should reject shelter registration while authentication is initializing', async () => {
            initializing.set(true);

            await expect(
                service.registerShelter(shelterData),
            ).rejects.toThrow('Authentication is initializing');

            expect(authMock.createAccount).not.toHaveBeenCalled();
            httpTesting.expectNone(shelterUrl);
        });
    });
});