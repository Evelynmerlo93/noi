import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
    email,
    form,
    FormField,
    maxLength,
    minLength,
    required,
    submit,
    validate,
} from '@angular/forms/signals';

import { AuthService } from '../../../../core/services/auth';
import {
    RegistrationService,
    type RegisterAdopterData,
    type RegistrationResult,
} from '../../../../core/services/registration';

import { LoginForm } from '../../components/login-form/login-form';
import { ShelterRegisterForm } from '../../components/shelter-register-form/shelter-register-form';
import {
    AccountTypeSelector,
    type AccountType,
} from '../../components/account-type-selector/account-type-selector';

type AuthMode = 'login' | 'register';

interface RegistrationFormData extends RegisterAdopterData {
    confirmPassword: string;
}

@Component({
    selector: 'app-auth',
    imports: [
        FormField,
        LoginForm,
        AccountTypeSelector,
        ShelterRegisterForm,
    ],
    templateUrl: './auth.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrl: './auth.scss',
})
export class Auth {
    private readonly registrationService = inject(RegistrationService);

    protected readonly authService = inject(AuthService);

    // Authentication state

    readonly mode = signal<AuthMode>('register');
    readonly accountType = signal<AccountType>('adopter');

    readonly errorMessage = signal('');
    readonly result = signal<RegistrationResult | null>(null);
    readonly retryingVerification = signal(false);
    readonly shelterRegistrationBusy = signal(false);

    // Adopter registration model

    readonly model = signal<RegistrationFormData>({
        firstName: '',
        lastName: '',
        locality: '',
        email: '',
        password: '',
        confirmPassword: '',
        acceptTerms: false,
    });

    // Signal Forms validation

    readonly registerForm = form(this.model, (path) => {
        required(path.firstName, {
            message: 'Introduce tu nombre.',
        });

        maxLength(path.firstName, 80, {
            message: 'El nombre no puede superar los 80 caracteres.',
        });

        validate(path.firstName, ({ value }) =>
            value() && !value().trim()
                ? {
                    kind: 'blank',
                    message: 'Introduce un nombre válido.',
                }
                : null,
        );

        required(path.lastName, {
            message: 'Introduce tus apellidos.',
        });

        maxLength(path.lastName, 80, {
            message: 'Los apellidos no pueden superar los 80 caracteres.',
        });

        validate(path.lastName, ({ value }) =>
            value() && !value().trim()
                ? {
                    kind: 'blank',
                    message: 'Introduce apellidos válidos.',
                }
                : null,
        );

        required(path.locality, {
            message: 'Introduce tu localidad.',
        });

        maxLength(path.locality, 100, {
            message: 'La localidad no puede superar los 100 caracteres.',
        });

        validate(path.locality, ({ value }) =>
            value() && !value().trim()
                ? {
                    kind: 'blank',
                    message: 'Introduce una localidad válida.',
                }
                : null,
        );

        required(path.email, {
            message: 'Introduce tu correo electrónico.',
        });

        email(path.email, {
            message: 'Introduce un correo electrónico válido.',
        });

        required(path.password, {
            message: 'Introduce una contraseña.',
        });

        minLength(path.password, 12, {
            message: 'La contraseña debe tener al menos 12 caracteres.',
        });

        required(path.confirmPassword, {
            message: 'Confirma tu contraseña.',
        });

        validate(path.confirmPassword, ({ value, valueOf }) =>
            value() !== valueOf(path.password)
                ? {
                    kind: 'passwordMismatch',
                    message: 'Las contraseñas no coinciden.',
                }
                : null,
        );

        validate(path.acceptTerms, ({ value }) =>
            value()
                ? null
                : {
                    kind: 'termsRequired',
                    message: 'Debes aceptar los términos y condiciones.',
                },
        );
    });

    // Shared registration state

    readonly registrationBusy = computed(() =>
        this.registerForm().submitting() ||
        this.retryingVerification() ||
        this.shelterRegistrationBusy(),
    );

    // Authentication navigation

    setMode(mode: AuthMode): void {
        if (
            this.mode() === mode ||
            this.registrationBusy()
        ) {
            return;
        }

        this.errorMessage.set('');
        this.clearPasswords();
        this.mode.set(mode);
    }

    setAccountType(type: AccountType): void {
        if (
            this.accountType() === type ||
            this.registrationBusy()
        ) {
            return;
        }

        this.errorMessage.set('');
        this.clearPasswords();
        this.accountType.set(type);
    }

    // Adopter registration

    async onSubmit(event: Event): Promise<void> {
        event.preventDefault();

        if (
            this.mode() !== 'register' ||
            this.accountType() !== 'adopter' ||
            this.registrationBusy() ||
            this.authService.isInitializing() ||
            this.result()
        ) {
            return;
        }

        this.errorMessage.set('');

        this.normalizeEmail();

        this.registerForm().markAsTouched();

        await submit(this.registerForm, {
            action: async () => {
                const data = this.model();

                try {
                    const result =
                        await this.registrationService.registerAdopter({
                            firstName: data.firstName,
                            lastName: data.lastName,
                            locality: data.locality,
                            email: data.email,
                            password: data.password,
                            acceptTerms: data.acceptTerms,
                        });

                    this.result.set(result);
                    this.clearPasswords();
                } catch (error) {
                    this.errorMessage.set(
                        this.getErrorMessage(error),
                    );
                }
            },
        });
    }

    // Email verification

    async retryVerification(): Promise<void> {
        const result = this.result();
        const user = this.authService.user();

        if (
            !result ||
            result.verificationStatus === 'already-verified' ||
            this.registrationBusy()
        ) {
            return;
        }

        if (
            !user ||
            user.email?.trim().toLowerCase() !== result.profile.email
        ) {
            this.errorMessage.set(
                'No se pudo recuperar tu sesión.',
            );

            return;
        }

        this.retryingVerification.set(true);
        this.errorMessage.set('');

        try {
            await this.authService.sendVerificationEmail(user);

            this.result.set({
                ...result,
                verificationStatus: user.emailVerified
                    ? 'already-verified'
                    : 'sent',
            });
        } catch {
            this.errorMessage.set(
                'No se pudo enviar el correo. Inténtalo más tarde.',
            );
        } finally {
            this.retryingVerification.set(false);
        }
    }

    // Form helpers

    normalizeEmail(): void {
        const current = this.model();
        const normalizedEmail = current.email.trim().toLowerCase();

        if (current.email === normalizedEmail) {
            return;
        }

        this.model.update((data) => ({
            ...data,
            email: normalizedEmail,
        }));
    }

    private clearPasswords(): void {
        this.model.update((current) => ({
            ...current,
            password: '',
            confirmPassword: '',
        }));
    }

    // Error handling

    private getErrorMessage(error: unknown): string {
        if (error instanceof HttpErrorResponse) {
            if (error.status === 409) {
                return 'Ya existe una cuenta asociada a estos datos.';
            }

            return 'No se pudo guardar tu perfil. Inténtalo nuevamente.';
        }

        if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error
        ) {
            switch (error.code) {
                case 'auth/email-already-in-use':
                    return 'Este correo ya está registrado.';

                case 'auth/weak-password':
                case 'auth/password-does-not-meet-requirements':
                    return 'La contraseña no cumple los requisitos de seguridad.';

                case 'auth/network-request-failed':
                    return 'Comprueba tu conexión a Internet.';

                case 'auth/too-many-requests':
                    return 'Demasiados intentos. Inténtalo más tarde.';
            }
        }

        if (
            error instanceof Error &&
            error.message === 'Another account is already authenticated'
        ) {
            return 'Ya tienes otra cuenta con una sesión activa.';
        }

        return 'No se pudo completar el registro. Inténtalo nuevamente.';
    }
}