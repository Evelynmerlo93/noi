import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { User } from 'firebase/auth';

import { Auth } from './auth';
import { AuthService } from '../../../../core/services/auth';
import {
    RegistrationService,
    type RegistrationResult,
} from '../../../../core/services/registration';

describe('Auth', () => {
    let component: Auth;
    let fixture: ComponentFixture<Auth>;

    const initializing = signal(false);
    const currentUser = signal<User | null>(null);

    const authMock = {
        user: currentUser.asReadonly(),
        isInitializing: initializing.asReadonly(),
        sendVerificationEmail: vi.fn(),
    };

    const registrationMock = {
        registerAdopter: vi.fn(),
    };

    const validData = {
        firstName: 'Evelyn',
        lastName: 'Merlo',
        locality: 'Barcelona',
        email: 'adopter@example.com',
        password: 'TestPassword123!',
        confirmPassword: 'TestPassword123!',
        acceptTerms: true,
    };

    const result: RegistrationResult = {
        profile: {
            id: 'database-user-001',
            firstName: 'Evelyn',
            lastName: 'Merlo',
            locality: 'Barcelona',
            email: 'adopter@example.com',
            role: 'ADOPTER',
            createdAt: '2026-12-23T12:00:00Z',
            updatedAt: '2026-12-23T12:00:00Z',
        },
        verificationStatus: 'sent',
    };

    beforeEach(async () => {
        vi.resetAllMocks();

        initializing.set(false);
        currentUser.set(null);

        registrationMock.registerAdopter.mockResolvedValue(result);
        authMock.sendVerificationEmail.mockResolvedValue(undefined);

        await TestBed.configureTestingModule({
            imports: [Auth],
            providers: [
                {
                    provide: AuthService,
                    useValue: authMock,
                },
                {
                    provide: RegistrationService,
                    useValue: registrationMock,
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(Auth);
        component = fixture.componentInstance;

        fixture.detectChanges();
        await fixture.whenStable();
    });

    function submitForm() {
        return component.onSubmit(
            new Event('submit', { cancelable: true }),
        );
    }

    it('should create and display the registration form', () => {
        expect(component).toBeTruthy();

        expect(fixture.nativeElement.textContent)
            .toContain('Crea tu cuenta');

        expect(component.registerForm().invalid()).toBe(true);
    });

    it('should update the signal model when an input changes', async () => {
        const input = fixture.nativeElement.querySelector(
            '#firstName',
        ) as HTMLInputElement;

        input.value = 'Evelyn';
        input.dispatchEvent(
            new Event('input', { bubbles: true }),
        );

        await fixture.whenStable();

        expect(component.model().firstName).toBe('Evelyn');
    });

    it.each([
        { firstName: '' },
        { firstName: '   ' },
        { lastName: '' },
        { locality: '' },
        { email: 'invalid-email' },
        { password: '123' },
        {
            password: 'Abcdef1234!',
            confirmPassword: 'Abcdef1234!',
        },
        { confirmPassword: 'different-password' },
        { acceptTerms: false },
    ])('should reject invalid form data: %j', async (invalidData) => {
        component.model.set({
            ...validData,
            ...invalidData,
        });

        await submitForm();

        expect(component.registerForm().invalid()).toBe(true);
        expect(registrationMock.registerAdopter).not.toHaveBeenCalled();
    });

    it('should accept a password with exactly 12 characters', async () => {
        component.model.set({
            ...validData,
            password: 'Abcdef12345!',
            confirmPassword: 'Abcdef12345!',
        });

        expect(component.registerForm().valid()).toBe(true);

        await submitForm();

        expect(registrationMock.registerAdopter)
            .toHaveBeenCalledTimes(1);
    });

    it('should submit valid registration data', async () => {
        component.model.set(validData);

        await submitForm();

        expect(registrationMock.registerAdopter)
            .toHaveBeenCalledExactlyOnceWith({
                firstName: validData.firstName,
                lastName: validData.lastName,
                locality: validData.locality,
                email: validData.email,
                password: validData.password,
                acceptTerms: true,
            });

        expect(component.result()).toEqual(result);
        expect(component.model().password).toBe('');
        expect(component.model().confirmPassword).toBe('');

        fixture.detectChanges();

        expect(fixture.nativeElement.textContent)
            .toContain('¡Bienvenido a NOI!');
    });

    it('should display an error when registration fails', async () => {
        registrationMock.registerAdopter.mockRejectedValue({
            code: 'auth/email-already-in-use',
        });

        component.model.set(validData);

        await submitForm();

        expect(component.result()).toBeNull();

        expect(component.errorMessage())
            .toBe('Este correo ya está registrado.');

        fixture.detectChanges();

        expect(fixture.nativeElement.textContent)
            .toContain('Este correo ya está registrado.');
    });

    it('should display the password policy error from Firebase', async () => {
        registrationMock.registerAdopter.mockRejectedValue({
            code: 'auth/password-does-not-meet-requirements',
        });

        component.model.set(validData);

        await submitForm();

        expect(component.result()).toBeNull();

        expect(component.errorMessage())
            .toBe('La contraseña no cumple los requisitos de seguridad.');
    });

    it('should prevent submission while authentication initializes', async () => {
        initializing.set(true);
        component.model.set(validData);

        await submitForm();

        expect(registrationMock.registerAdopter).not.toHaveBeenCalled();
    });

    it('should retry a failed verification email', async () => {
        const user = {
            email: validData.email,
            emailVerified: false,
        } as User;

        currentUser.set(user);

        component.result.set({
            ...result,
            verificationStatus: 'failed',
        });

        await component.retryVerification();

        expect(authMock.sendVerificationEmail)
            .toHaveBeenCalledExactlyOnceWith(user);

        expect(component.result()?.verificationStatus).toBe('sent');
    });

    it('should resend a verification email after a successful first dispatch', async () => {
        const user = {
            email: validData.email,
            emailVerified: false,
        } as User;

        currentUser.set(user);

        component.result.set({
            ...result,
            verificationStatus: 'sent',
        });

        fixture.detectChanges();

        expect(fixture.nativeElement.textContent)
            .toContain('Reenviar correo');

        await component.retryVerification();

        expect(authMock.sendVerificationEmail)
            .toHaveBeenCalledExactlyOnceWith(user);

        expect(component.result()?.verificationStatus).toBe('sent');
    });

    it('should not resend an email when verification is already completed', async () => {
        currentUser.set({
            email: validData.email,
            emailVerified: true,
        } as User);

        component.result.set({
            ...result,
            verificationStatus: 'already-verified',
        });

        await component.retryVerification();

        expect(authMock.sendVerificationEmail).not.toHaveBeenCalled();
    });

    it('should display an error if verification retry fails', async () => {
        currentUser.set({
            email: validData.email,
            emailVerified: false,
        } as User);

        component.result.set({
            ...result,
            verificationStatus: 'failed',
        });

        authMock.sendVerificationEmail.mockRejectedValue(
            new Error('Verification failed'),
        );

        await component.retryVerification();

        expect(component.errorMessage())
            .toBe('No se pudo enviar el correo. Inténtalo más tarde.');

        expect(component.result()?.verificationStatus).toBe('failed');
        expect(component.retryingVerification()).toBe(false);
    });

    it('should prevent resending when the user session is missing', async () => {
        currentUser.set(null);

        component.result.set({
            ...result,
            verificationStatus: 'sent',
        });

        await component.retryVerification();

        expect(authMock.sendVerificationEmail).not.toHaveBeenCalled();

        expect(component.errorMessage())
            .toBe('No se pudo recuperar tu sesión.');
    });
});