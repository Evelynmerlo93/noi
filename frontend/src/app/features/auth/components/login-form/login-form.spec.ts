import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { LoginForm } from './login-form';
import { AuthService } from '../../../../core/services/auth';
import { SessionService } from '../../../../core/services/session';
import type { UserProfile } from '../../../../core/services/profile';

describe('LoginForm', () => {
    let component: LoginForm;
    let fixture: ComponentFixture<LoginForm>;

    const initializing = signal(false);

    const profile: UserProfile = {
        id: 'database-user-123',
        firstName: 'Test',
        lastName: 'Adopter',
        email: 'adopter@example.com',
        locality: 'Barcelona',
        role: 'ADOPTER',
        createdAt: '2026-12-27T10:00:00.000Z',
        updatedAt: '2026-12-27T10:00:00.000Z',
    };

    const authServiceMock = {
        isInitializing: initializing.asReadonly(),
    };

    const sessionServiceMock = {
        login: vi.fn(),
    };

    const routerMock = {
        navigate: vi.fn(),
    };

    beforeEach(async () => {
        vi.resetAllMocks();

        initializing.set(false);

        sessionServiceMock.login.mockResolvedValue(profile);
        routerMock.navigate.mockResolvedValue(true);

        await TestBed.configureTestingModule({
            imports: [LoginForm],
            providers: [
                {
                    provide: AuthService,
                    useValue: authServiceMock,
                },
                {
                    provide: SessionService,
                    useValue: sessionServiceMock,
                },
                {
                    provide: Router,
                    useValue: routerMock,
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(LoginForm);
        component = fixture.componentInstance;

        fixture.detectChanges();

        await fixture.whenStable();
    });

    function fillValidForm(): void {
        component.model.set({
            email: 'adopter@example.com',
            password: 'TestPassword123!',
        });

        fixture.detectChanges();
    }

    function submitEvent(): Event {
        return new Event('submit', {
            cancelable: true,
        });
    }

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with empty credentials', () => {
        expect(component.model()).toEqual({
            email: '',
            password: '',
        });
    });

    it('should require an email', () => {
        expect(component.loginForm.email().invalid()).toBe(true);
    });

    it('should reject an invalid email', () => {
        component.model.set({
            email: 'invalid-email',
            password: 'TestPassword123!',
        });

        expect(component.loginForm.email().invalid()).toBe(true);
    });

    it('should require a password', () => {
        expect(component.loginForm.password().invalid()).toBe(true);
    });

    it('should accept valid credentials', () => {
        fillValidForm();

        expect(component.loginForm().valid()).toBe(true);
    });

    it('should hide the password by default', () => {
        const input = fixture.nativeElement.querySelector(
            '#login-password',
        ) as HTMLInputElement;

        expect(component.showPassword()).toBe(false);
        expect(input.type).toBe('password');
    });

    it('should toggle password visibility', () => {
        const input = fixture.nativeElement.querySelector(
            '#login-password',
        ) as HTMLInputElement;

        component.togglePassword();
        fixture.detectChanges();

        expect(component.showPassword()).toBe(true);
        expect(input.type).toBe('text');

        component.togglePassword();
        fixture.detectChanges();

        expect(component.showPassword()).toBe(false);
        expect(input.type).toBe('password');
    });

    it('should not submit an invalid form', async () => {
        await component.onSubmit(submitEvent());

        expect(sessionServiceMock.login).not.toHaveBeenCalled();
        expect(routerMock.navigate).not.toHaveBeenCalled();
    });

    it('should not submit while authentication is initializing', async () => {
        fillValidForm();

        initializing.set(true);

        await component.onSubmit(submitEvent());

        expect(sessionServiceMock.login).not.toHaveBeenCalled();
    });

    it('should disable the submit button while authentication is initializing', () => {
        initializing.set(true);

        fixture.detectChanges();

        const button = fixture.nativeElement.querySelector(
            'button[type="submit"]',
        ) as HTMLButtonElement;

        expect(button.disabled).toBe(true);
    });

    it('should login with the submitted credentials', async () => {
        fillValidForm();

        await component.onSubmit(submitEvent());

        expect(sessionServiceMock.login)
            .toHaveBeenCalledExactlyOnceWith(
                'adopter@example.com',
                'TestPassword123!',
            );
    });

    it.each([
        ['ADOPTER', '/adoptar'],
        ['SHELTER', '/protectora/dashboard'],
        ['ADMIN', '/admin/dashboard'],
    ] as const)(
        'should redirect a %s user to the correct route',
        async (role, route) => {
            sessionServiceMock.login.mockResolvedValue({
                ...profile,
                role,
            });

            fillValidForm();

            await component.onSubmit(submitEvent());

            expect(routerMock.navigate)
                .toHaveBeenCalledExactlyOnceWith([route]);
        },
    );

    it('should clear the password after successful login', async () => {
        fillValidForm();

        await component.onSubmit(submitEvent());

        expect(component.model().password).toBe('');
    });

    it('should display a generic error when login fails', async () => {
        sessionServiceMock.login.mockRejectedValue(
            new Error('Invalid credentials'),
        );

        fillValidForm();

        await component.onSubmit(submitEvent());

        fixture.detectChanges();

        expect(component.errorMessage()).toBe(
            'No se ha podido iniciar sesión. Comprueba tus datos e inténtalo nuevamente.',
        );

        const alert = fixture.nativeElement.querySelector(
            '[role="alert"]',
        ) as HTMLElement;

        expect(alert.textContent).toContain(
            'No se ha podido iniciar sesión.',
        );

        expect(routerMock.navigate).not.toHaveBeenCalled();
    });

    it('should display an error when navigation fails', async () => {
        routerMock.navigate.mockResolvedValue(false);

        fillValidForm();

        await component.onSubmit(submitEvent());

        expect(component.errorMessage()).toBe(
            'No se ha podido acceder a tu espacio.',
        );
    });

    it('should handle navigation errors', async () => {
        routerMock.navigate.mockRejectedValue(
            new Error('Navigation failed'),
        );

        fillValidForm();

        await component.onSubmit(submitEvent());

        expect(component.errorMessage()).toBe(
            'No se ha podido acceder a tu espacio.',
        );
    });

    it('should clear the previous error before a new login attempt', async () => {
        component.errorMessage.set('Previous error');

        fillValidForm();

        await component.onSubmit(submitEvent());

        expect(component.errorMessage()).toBe('');
    });

    it('should prevent duplicate login submissions', async () => {
        let resolveLogin!: (value: UserProfile) => void;

        sessionServiceMock.login.mockReturnValue(
            new Promise<UserProfile>((resolve) => {
                resolveLogin = resolve;
            }),
        );

        fillValidForm();

        const firstSubmission = component.onSubmit(submitEvent());

        await Promise.resolve();

        expect(component.loginForm().submitting()).toBe(true);

        await component.onSubmit(submitEvent());

        expect(sessionServiceMock.login).toHaveBeenCalledOnce();

        resolveLogin(profile);

        await firstSubmission;

        expect(component.loginForm().submitting()).toBe(false);
    });
});