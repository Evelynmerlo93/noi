import { signal } from '@angular/core';
import {
    ComponentFixture,
    TestBed,
} from '@angular/core/testing';
import type { User } from 'firebase/auth';

import { ShelterRegisterForm } from './shelter-register-form';
import { AuthService } from '../../../../core/services/auth';
import {
    RegistrationService,
    type RegistrationResult,
    type ShelterProfile,
} from '../../../../core/services/registration';

describe('ShelterRegisterForm', () => {
    let component: ShelterRegisterForm;
    let fixture: ComponentFixture<ShelterRegisterForm>;

    const initializing = signal(false);
    const currentUser = signal<User | null>(null);

    const registrationServiceMock = {
        registerShelter: vi.fn(),
    };

    const authServiceMock = {
        user: currentUser,
        isInitializing: initializing,
        sendVerificationEmail: vi.fn(),
    };

    const validData = {
        firstName: 'Evelyn',
        lastName: 'Test',
        locality: 'Barcelona',
        email: 'shelter@example.com',
        password: 'TestPassword123!',
        confirmPassword: 'TestPassword123!',
        shelterName: 'Protectora NOI',
        nif: 'G12345678',
        registrationNumber: 'REG-001',
        contactEmail: 'contact@example.com',
        contactPhone: '+34612345678',
        shelterLocality: 'Barcelona',
        website: 'https://example.com',
        publicAddress: 'Calle de prueba',
        acceptTerms: true,
    };

    const profile: ShelterProfile = {
        id: 'database-user-123',
        firstName: validData.firstName,
        lastName: validData.lastName,
        email: validData.email,
        locality: validData.locality,
        role: 'SHELTER',
        createdAt: '2026-12-28T00:00:00.000Z',
        updatedAt: '2026-12-28T00:00:00.000Z',
        shelter: {
            id: 'shelter-123',
            name: validData.shelterName,
            nif: validData.nif,
            verificationStatus: 'PENDING',
        },
    };

    const registrationResult: RegistrationResult<ShelterProfile> = {
        profile,
        verificationStatus: 'sent',
    };

    const authenticatedUser = {
        uid: 'firebase-user-123',
        email: validData.email,
        emailVerified: false,
    } as User;

    beforeEach(async () => {
        vi.resetAllMocks();

        initializing.set(false);
        currentUser.set(null);

        registrationServiceMock.registerShelter
            .mockResolvedValue(registrationResult);

        authServiceMock.sendVerificationEmail
            .mockResolvedValue(undefined);

        await TestBed.configureTestingModule({
            imports: [ShelterRegisterForm],
            providers: [
                {
                    provide: AuthService,
                    useValue: authServiceMock,
                },
                {
                    provide: RegistrationService,
                    useValue: registrationServiceMock,
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(ShelterRegisterForm);
        component = fixture.componentInstance;

        fixture.detectChanges();

        await fixture.whenStable();
    });

    function fillValidForm(): void {
        component.model.set({ ...validData });
        fixture.detectChanges();
    }

    function submitEvent(): Event {
        return new Event('submit', {
            cancelable: true,
        });
    }

    // Component rendering

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should display the shelter registration form', () => {
        expect(fixture.nativeElement.textContent)
            .toContain('Registra tu protectora');

        expect(fixture.nativeElement.textContent)
            .toContain('Datos del representante');

        expect(fixture.nativeElement.textContent)
            .toContain('Datos de la protectora');

        expect(fixture.nativeElement.textContent)
            .toContain('Datos de acceso');
    });

    it('should initialize with an invalid empty form', () => {
        expect(component.registerForm().invalid()).toBe(true);
    });

    // Form validation

    it('should accept valid registration data', () => {
        fillValidForm();

        expect(component.registerForm().valid()).toBe(true);
    });

    it.each([
        { firstName: '' },
        { firstName: '   ' },
        { lastName: '' },
        { locality: '' },
        { email: 'invalid-email' },
        { password: '123' },
        { confirmPassword: 'different-password' },
        { shelterName: '' },
        { shelterName: '   ' },
        { nif: '123' },
        { registrationNumber: '' },
        { contactEmail: 'invalid-email' },
        { contactPhone: 'invalid-phone' },
        { shelterLocality: '' },
        { website: 'invalid-website' },
        { acceptTerms: false },
    ])('should reject invalid form data: %j', (invalidData) => {
        component.model.set({
            ...validData,
            ...invalidData,
        });

        expect(component.registerForm().invalid()).toBe(true);
    });

    it('should accept empty optional fields', () => {
        component.model.set({
            ...validData,
            website: '',
            publicAddress: '',
        });

        expect(component.registerForm().valid()).toBe(true);
    });

    // Registration

    it('should not submit an invalid form', async () => {
        await component.onSubmit(submitEvent());

        expect(
            registrationServiceMock.registerShelter,
        ).not.toHaveBeenCalled();
    });

    it('should not submit while authentication initializes', async () => {
        fillValidForm();

        initializing.set(true);

        await component.onSubmit(submitEvent());

        expect(
            registrationServiceMock.registerShelter,
        ).not.toHaveBeenCalled();
    });

    it('should submit valid shelter registration data', async () => {
        fillValidForm();

        await component.onSubmit(submitEvent());

        expect(
            registrationServiceMock.registerShelter,
        ).toHaveBeenCalledExactlyOnceWith({
            firstName: validData.firstName,
            lastName: validData.lastName,
            locality: validData.locality,
            email: validData.email,
            password: validData.password,
            shelterName: validData.shelterName,
            nif: validData.nif,
            registrationNumber: validData.registrationNumber,
            contactEmail: validData.contactEmail,
            contactPhone: validData.contactPhone,
            shelterLocality: validData.shelterLocality,
            website: validData.website,
            publicAddress: validData.publicAddress,
            acceptTerms: true,
        });

        expect(component.result()).toEqual(registrationResult);
    });

    it('should display the registration confirmation', async () => {
        fillValidForm();

        await component.onSubmit(submitEvent());

        fixture.detectChanges();

        expect(fixture.nativeElement.textContent)
            .toContain('¡Ya eres parte de NOI!');

        expect(fixture.nativeElement.textContent)
            .toContain('pendiente de aprobación');
    });

    it('should clear passwords after registration', async () => {
        fillValidForm();

        await component.onSubmit(submitEvent());

        expect(component.model().password).toBe('');
        expect(component.model().confirmPassword).toBe('');
    });

    it('should display an error when registration fails', async () => {
        registrationServiceMock.registerShelter
            .mockRejectedValue(new Error('Registration failed'));

        fillValidForm();

        await component.onSubmit(submitEvent());

        expect(component.errorMessage()).toBe(
            'Algo no ha salido como esperábamos. Inténtalo de nuevo en unos instantes.',
        );

        expect(component.result()).toBeNull();
    });

    it('should notify the parent during registration', async () => {
        const busyStates: boolean[] = [];

        component.busyChange.subscribe((busy) => {
            busyStates.push(busy);
        });

        fillValidForm();

        await component.onSubmit(submitEvent());

        expect(busyStates).toEqual([true, false]);
    });

    it('should prevent duplicate registration submissions', async () => {
        let resolveRegistration!: (
            value: RegistrationResult<ShelterProfile>,
        ) => void;

        registrationServiceMock.registerShelter.mockReturnValue(
            new Promise<RegistrationResult<ShelterProfile>>((resolve) => {
                resolveRegistration = resolve;
            }),
        );

        fillValidForm();

        const firstSubmission = component.onSubmit(submitEvent());

        await Promise.resolve();

        await component.onSubmit(submitEvent());

        expect(
            registrationServiceMock.registerShelter,
        ).toHaveBeenCalledOnce();

        resolveRegistration(registrationResult);

        await firstSubmission;
    });

    // Email verification

    it('should resend the verification email', async () => {
        currentUser.set(authenticatedUser);

        component.result.set({
            ...registrationResult,
            verificationStatus: 'failed',
        });

        await component.retryVerification();

        expect(
            authServiceMock.sendVerificationEmail,
        ).toHaveBeenCalledExactlyOnceWith(authenticatedUser);

        expect(component.result()?.verificationStatus).toBe('sent');
    });

    it('should not resend verification when the user session is missing', async () => {
        component.result.set(registrationResult);

        await component.retryVerification();

        expect(
            authServiceMock.sendVerificationEmail,
        ).not.toHaveBeenCalled();

        expect(component.errorMessage()).not.toBe('');
    });

    it('should not resend verification for an already verified account', async () => {
        currentUser.set({
            ...authenticatedUser,
            emailVerified: true,
        } as User);

        component.result.set({
            ...registrationResult,
            verificationStatus: 'already-verified',
        });

        await component.retryVerification();

        expect(
            authServiceMock.sendVerificationEmail,
        ).not.toHaveBeenCalled();
    });

    it('should handle verification email errors', async () => {
        currentUser.set(authenticatedUser);
        component.result.set(registrationResult);

        authServiceMock.sendVerificationEmail
            .mockRejectedValue(new Error('Email dispatch failed'));

        await component.retryVerification();

        expect(component.errorMessage()).toBe(
            'No hemos podido reenviar el correo. Inténtalo de nuevo en unos instantes.',
        );

        expect(component.retryingVerification()).toBe(false);
    });

    // Legal documents

    it.each([
        {
            path: '/terminos-y-condiciones',
            label: 'términos y condiciones',
        },
        {
            path: '/politica-de-privacidad',
            label: 'política de privacidad',
        },
    ])(
        'should provide a secure link to $label',
        ({ path, label }) => {
            const element = fixture.nativeElement as HTMLElement;

            const link = element.querySelector<HTMLAnchorElement>(
                `.legal-links a[href="${path}"]`,
            );

            expect(link).not.toBeNull();
            expect(link?.textContent?.trim()).toBe(label);
            expect(link?.getAttribute('target')).toBe('_blank');
            expect(link?.relList.contains('noopener')).toBe(true);
            expect(link?.relList.contains('noreferrer')).toBe(true);
        },
    );

    it('should display the legal documents before the terms checkbox', () => {
        const element = fixture.nativeElement as HTMLElement;

        const links = element.querySelector('.legal-links');

        const checkbox = element.querySelector<HTMLInputElement>(
            '#shelter-terms',
        );

        expect(links).not.toBeNull();
        expect(checkbox).not.toBeNull();

        expect(
            links!.compareDocumentPosition(checkbox!) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();

        expect(checkbox?.checked).toBe(false);
        expect(component.model().acceptTerms).toBe(false);
    });

    it('should hide registration legal links after successful registration', async () => {
        fillValidForm();

        await component.onSubmit(submitEvent());

        fixture.detectChanges();

        const element = fixture.nativeElement as HTMLElement;

        expect(component.result()).toEqual(registrationResult);

        expect(
            element.querySelector('.legal-links'),
        ).toBeNull();
    });

});