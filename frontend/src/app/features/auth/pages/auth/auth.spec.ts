import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { User } from 'firebase/auth';

import { Auth } from './auth';
import { AuthService } from '../../../../core/services/auth';
import { SessionService } from '../../../../core/services/session';
import { LoginForm } from '../../components/login-form/login-form';
import { AccountTypeSelector } from '../../components/account-type-selector/account-type-selector';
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

    const sessionMock = {
        login: vi.fn(),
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
        sessionMock.login.mockResolvedValue(result.profile);

        await TestBed.configureTestingModule({
            imports: [Auth],
            providers: [
                provideRouter([]),
                {
                    provide: AuthService,
                    useValue: authMock,
                },
                {
                    provide: RegistrationService,
                    useValue: registrationMock,
                },
                {
                    provide: SessionService,
                    useValue: sessionMock,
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

    // Registration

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

        expect(registrationMock.registerAdopter)
            .not.toHaveBeenCalled();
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
            .toContain('¡Ya eres parte de NOI!');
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

        expect(registrationMock.registerAdopter)
            .not.toHaveBeenCalled();
    });

    // Email normalization

    it.each([
        ' ADOPTER@EXAMPLE.COM ',
        'adopter@example.com ',
        '  adopter@example.com',
    ])('should normalize the email before submitting: %s', async (value) => {
        component.model.set({
            ...validData,
            email: value,
        });

        await submitForm();

        expect(component.model().email)
            .toBe('adopter@example.com');

        expect(registrationMock.registerAdopter)
            .toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({
                    email: 'adopter@example.com',
                }),
            );
    });

    it.each([
        'adopter @example.com',
        'adopter@example..com',
        'invalid-email',
        '   ',
    ])('should reject an invalid normalized email: %s', async (value) => {
        component.model.set({
            ...validData,
            email: value,
        });

        await submitForm();

        expect(component.registerForm.email().invalid())
            .toBe(true);

        expect(registrationMock.registerAdopter)
            .not.toHaveBeenCalled();
    });

    it('should normalize the email when leaving the input', async () => {
        component.model.set({
            ...validData,
            email: ' ADOPTER@EXAMPLE.COM ',
        });

        fixture.detectChanges();

        const input = fixture.nativeElement.querySelector(
            '#email',
        ) as HTMLInputElement;

        input.dispatchEvent(new Event('blur'));

        await fixture.whenStable();
        fixture.detectChanges();

        expect(component.model().email)
            .toBe('adopter@example.com');

        expect(input.value)
            .toBe('adopter@example.com');

        expect(component.registerForm.email().valid())
            .toBe(true);
    });

    // Form accessibility

    it('should associate each registration input with a semantic label', () => {
        const fieldIds = [
            'firstName',
            'lastName',
            'locality',
            'email',
            'password',
            'confirmPassword',
            'acceptTerms',
        ];

        for (const id of fieldIds) {
            const input = fixture.nativeElement.querySelector(
                `#${id}`,
            ) as HTMLInputElement;

            const label = fixture.nativeElement.querySelector(
                `label[for="${id}"]`,
            ) as HTMLLabelElement;

            expect(input).toBeTruthy();
            expect(label).toBeTruthy();
            expect(label.htmlFor).toBe(id);
            expect(label.textContent?.trim()).not.toBe('');
        }
    });

    it('should associate an invalid email with its error message', () => {
        component.model.set({
            ...validData,
            email: 'invalid-email',
        });

        component.registerForm.email().markAsTouched();

        fixture.detectChanges();

        const input = fixture.nativeElement.querySelector(
            '#email',
        ) as HTMLInputElement;

        const errors = fixture.nativeElement.querySelector(
            '#email-errors',
        ) as HTMLElement;

        expect(input.getAttribute('aria-invalid'))
            .toBe('true');

        expect(input.getAttribute('aria-describedby'))
            .toBe('email-errors');

        expect(errors).toBeTruthy();

        expect(errors.textContent)
            .toContain('Introduce un correo electrónico válido.');
    });

    it('should preserve the password hint when displaying validation errors', () => {
        component.model.set({
            ...validData,
            password: '123',
        });

        component.registerForm.password().markAsTouched();

        fixture.detectChanges();

        const input = fixture.nativeElement.querySelector(
            '#password',
        ) as HTMLInputElement;

        const descriptionIds =
            input.getAttribute('aria-describedby')?.split(/\s+/);

        expect(input.getAttribute('aria-invalid'))
            .toBe('true');

        expect(descriptionIds)
            .toContain('password-hint');

        expect(descriptionIds)
            .toContain('password-errors');

        expect(
            fixture.nativeElement.querySelector('#password-hint'),
        ).toBeTruthy();

        expect(
            fixture.nativeElement.querySelector('#password-errors'),
        ).toBeTruthy();
    });

    it('should associate the terms checkbox with its validation error', () => {
        component.model.set({
            ...validData,
            acceptTerms: false,
        });

        component.registerForm.acceptTerms().markAsTouched();

        fixture.detectChanges();

        const checkbox = fixture.nativeElement.querySelector(
            '#acceptTerms',
        ) as HTMLInputElement;

        const errors = fixture.nativeElement.querySelector(
            '#acceptTerms-errors',
        ) as HTMLElement;

        expect(checkbox.getAttribute('aria-invalid'))
            .toBe('true');

        expect(checkbox.getAttribute('aria-describedby'))
            .toBe('acceptTerms-errors');

        expect(errors).toBeTruthy();

        expect(errors.textContent)
            .toContain('Debes aceptar los términos y condiciones.');
    });

    it('should remove accessibility error references after correcting an email', () => {
        component.model.set({
            ...validData,
            email: 'invalid-email',
        });

        component.registerForm.email().markAsTouched();

        fixture.detectChanges();

        component.model.update(current => ({
            ...current,
            email: 'adopter@example.com',
        }));

        fixture.detectChanges();

        const input = fixture.nativeElement.querySelector(
            '#email',
        ) as HTMLInputElement;

        expect(input.getAttribute('aria-invalid'))
            .toBe('false');

        expect(input.hasAttribute('aria-describedby'))
            .toBe(false);

        expect(
            fixture.nativeElement.querySelector('#email-errors'),
        ).toBeNull();
    });

    // Email verification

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

        expect(component.result()?.verificationStatus)
            .toBe('sent');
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

        expect(component.result()?.verificationStatus)
            .toBe('sent');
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

        expect(authMock.sendVerificationEmail)
            .not.toHaveBeenCalled();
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

        expect(component.result()?.verificationStatus)
            .toBe('failed');

        expect(component.retryingVerification())
            .toBe(false);
    });

    it('should prevent resending when the user session is missing', async () => {
        currentUser.set(null);

        component.result.set({
            ...result,
            verificationStatus: 'sent',
        });

        await component.retryVerification();

        expect(authMock.sendVerificationEmail)
            .not.toHaveBeenCalled();

        expect(component.errorMessage())
            .toBe('No se pudo recuperar tu sesión.');
    });

    // Authentication modes

    it('should use registration mode by default', () => {
        expect(component.mode()).toBe('register');
        expect(component.accountType()).toBe('adopter');

        expect(
            fixture.debugElement.query(By.directive(LoginForm)),
        ).toBeNull();
    });

    it('should display the account type selector in registration mode', () => {
        expect(
            fixture.debugElement.query(By.directive(AccountTypeSelector)),
        ).toBeTruthy();
    });

    it('should switch to login when clicking the login tab', async () => {
        const buttons = fixture.nativeElement.querySelectorAll(
            '.auth-navigation button',
        ) as NodeListOf<HTMLButtonElement>;

        const loginButton = Array.from(buttons).find(
            (button) =>
                button.textContent?.trim() === 'Iniciar sesión',
        );

        expect(loginButton).toBeDefined();

        loginButton!.click();

        await fixture.whenStable();

        expect(component.mode()).toBe('login');

        expect(
            fixture.debugElement.query(By.directive(LoginForm)),
        ).toBeTruthy();

        expect(
            fixture.debugElement.query(By.directive(AccountTypeSelector)),
        ).toBeNull();
    });

    it('should return to registration mode from login', () => {
        component.setMode('login');

        fixture.detectChanges();

        component.setMode('register');

        fixture.detectChanges();

        expect(component.mode()).toBe('register');

        expect(fixture.nativeElement.textContent)
            .toContain('Crea tu cuenta');

        expect(
            fixture.debugElement.query(By.directive(LoginForm)),
        ).toBeNull();
    });

    it('should clear passwords and errors when switching modes', () => {
        component.model.set({ ...validData });
        component.errorMessage.set('Previous error');

        component.setMode('login');

        expect(component.model().password).toBe('');
        expect(component.model().confirmPassword).toBe('');
        expect(component.errorMessage()).toBe('');
        expect(component.model().email).toBe(validData.email);
    });

    // Account type selection

    it('should display shelter registration when selecting shelter', async () => {
        const selector = fixture.debugElement.query(
            By.directive(AccountTypeSelector),
        );

        const buttons = selector.nativeElement.querySelectorAll(
            'button',
        ) as NodeListOf<HTMLButtonElement>;

        const shelterButton = Array.from(buttons).find(
            (button) =>
                button.textContent?.toLowerCase().includes('protectora'),
        );

        expect(shelterButton).toBeDefined();

        shelterButton!.click();

        await fixture.whenStable();

        expect(component.accountType()).toBe('shelter');

        expect(fixture.nativeElement.textContent)
            .toContain('Registra tu protectora');

        expect(
            fixture.nativeElement.querySelector('#firstName'),
        ).toBeNull();
    });

    it('should return to the adopter registration form', () => {
        component.setAccountType('shelter');

        fixture.detectChanges();

        component.setAccountType('adopter');

        fixture.detectChanges();

        expect(component.accountType()).toBe('adopter');

        expect(
            fixture.nativeElement.querySelector('#firstName'),
        ).toBeTruthy();
    });

    it('should clear passwords and errors when changing account type', () => {
        component.model.set({ ...validData });
        component.errorMessage.set('Previous error');

        component.setAccountType('shelter');

        expect(component.model().password).toBe('');
        expect(component.model().confirmPassword).toBe('');
        expect(component.errorMessage()).toBe('');
    });

    it('should prevent adopter registration in login mode', async () => {
        component.setMode('login');
        component.model.set({ ...validData });

        await submitForm();

        expect(registrationMock.registerAdopter)
            .not.toHaveBeenCalled();
    });

    it('should prevent adopter registration when shelter is selected', async () => {
        component.setAccountType('shelter');
        component.model.set({ ...validData });

        await submitForm();

        expect(registrationMock.registerAdopter)
            .not.toHaveBeenCalled();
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
        const checkbox = element.querySelector('#acceptTerms');

        expect(links).not.toBeNull();
        expect(checkbox).not.toBeNull();

        expect(
            links!.compareDocumentPosition(checkbox!) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();

        expect(component.model().acceptTerms).toBe(false);
    });

    it('should not display registration legal links in login mode', () => {
        component.setMode('login');

        fixture.detectChanges();

        const element = fixture.nativeElement as HTMLElement;

        expect(
            element.querySelector('.legal-links'),
        ).toBeNull();
    });

});