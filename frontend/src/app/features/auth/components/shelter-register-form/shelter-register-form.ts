import {
    ChangeDetectionStrategy,
    Component,
    inject,
    output,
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
    type RegisterShelterData,
    type RegistrationResult,
    type ShelterProfile,
} from '../../../../core/services/registration';

interface ShelterFormData extends RegisterShelterData {
    confirmPassword: string;
    website: string;
    publicAddress: string;
}

@Component({
    selector: 'app-shelter-register-form',
    imports: [FormField],
    templateUrl: './shelter-register-form.html',
    styleUrl: './shelter-register-form.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShelterRegisterForm {
    private readonly registrationService = inject(RegistrationService);

    protected readonly authService = inject(AuthService);

    readonly busyChange = output<boolean>();

    readonly errorMessage = signal('');
    readonly result = signal<RegistrationResult<ShelterProfile> | null>(null);
    readonly retryingVerification = signal(false);

    // Form field configuration

    readonly fieldGroups = [
        {
            title: 'Datos del representante',
            fields: [
                {
                    key: 'firstName',
                    label: 'Nombre',
                    type: 'text',
                    autocomplete: 'given-name',
                },
                {
                    key: 'lastName',
                    label: 'Apellidos',
                    type: 'text',
                    autocomplete: 'family-name',
                },
                {
                    key: 'locality',
                    label: 'Localidad',
                    type: 'text',
                    autocomplete: 'section-representative address-level2',
                },
            ],
        },
        {
            title: 'Datos de la protectora',
            fields: [
                {
                    key: 'shelterName',
                    label: 'Nombre de la protectora',
                    type: 'text',
                    autocomplete: 'organization',
                },
                {
                    key: 'nif',
                    label: 'NIF',
                    type: 'text',
                    autocomplete: 'off',
                },
                {
                    key: 'registrationNumber',
                    label: 'Número de registro',
                    type: 'text',
                    autocomplete: 'off',
                },
                {
                    key: 'contactEmail',
                    label: 'Correo de contacto',
                    type: 'email',
                    autocomplete: 'section-shelter email',
                },
                {
                    key: 'contactPhone',
                    label: 'Teléfono de contacto',
                    type: 'tel',
                    autocomplete: 'section-shelter tel',
                },
                {
                    key: 'shelterLocality',
                    label: 'Localidad de la protectora',
                    type: 'text',
                    autocomplete: 'section-shelter address-level2',
                },
                {
                    key: 'website',
                    label: 'Página web (opcional)',
                    type: 'url',
                    autocomplete: 'url',
                },
                {
                    key: 'publicAddress',
                    label: 'Dirección pública (opcional)',
                    type: 'text',
                    autocomplete: 'section-shelter street-address',
                },
            ],
        },
        {
            title: 'Datos de acceso',
            fields: [
                {
                    key: 'email',
                    label: 'Correo electrónico',
                    type: 'email',
                    autocomplete: 'section-account email',
                },
                {
                    key: 'password',
                    label: 'Contraseña',
                    type: 'password',
                    autocomplete: 'new-password',
                },
                {
                    key: 'confirmPassword',
                    label: 'Confirmar contraseña',
                    type: 'password',
                    autocomplete: 'new-password',
                },
            ],
        },
    ] as const;

    // Form model

    readonly model = signal<ShelterFormData>({
        firstName: '',
        lastName: '',
        locality: '',
        email: '',
        password: '',
        confirmPassword: '',
        shelterName: '',
        nif: '',
        registrationNumber: '',
        contactEmail: '',
        contactPhone: '',
        shelterLocality: '',
        website: '',
        publicAddress: '',
        acceptTerms: false,
    });

    // Signal Forms validation

    readonly registerForm = form(this.model, (path) => {

        // Representative information

        required(path.firstName, {
            message: '¿Cómo te llamas?',
        });

        maxLength(path.firstName, 80, {
            message: 'Tu nombre debe tener como máximo 80 caracteres.',
        });

        validate(path.firstName, ({ value }) =>
            value() && !value().trim()
                ? {
                    kind: 'blank',
                    message: 'Escribe tu nombre para continuar.',
                }
                : null,
        );

        required(path.lastName, {
            message: 'Indica tus apellidos.',
        });

        maxLength(path.lastName, 80, {
            message: 'Tus apellidos deben tener como máximo 80 caracteres.',
        });

        validate(path.lastName, ({ value }) =>
            value() && !value().trim()
                ? {
                    kind: 'blank',
                    message: 'Escribe tus apellidos para continuar.',
                }
                : null,
        );

        required(path.locality, {
            message: '¿En qué localidad vives?',
        });

        maxLength(path.locality, 100, {
            message: 'La localidad debe tener como máximo 100 caracteres.',
        });

        validate(path.locality, ({ value }) =>
            value() && !value().trim()
                ? {
                    kind: 'blank',
                    message: 'Indica una localidad válida.',
                }
                : null,
        );

        // Account credentials

        required(path.email, {
            message: 'Indica tu correo electrónico.',
        });

        email(path.email, {
            message: 'Revisa tu correo electrónico, parece que hay algún error.',
        });

        required(path.password, {
            message: 'Elige una contraseña para tu cuenta.',
        });

        minLength(path.password, 12, {
            message: 'Elige una contraseña de al menos 12 caracteres.',
        });

        required(path.confirmPassword, {
            message: 'Escribe tu contraseña una vez más.',
        });

        validate(path.confirmPassword, ({ value, valueOf }) =>
            value() !== valueOf(path.password)
                ? {
                    kind: 'passwordMismatch',
                    message: 'Las contraseñas no coinciden. Revísalas e inténtalo de nuevo.',
                }
                : null,
        );

        // Shelter information

        required(path.shelterName, {
            message: '¿Cómo se llama tu protectora?',
        });

        validate(path.shelterName, ({ value }) =>
            value() && !value().trim()
                ? {
                    kind: 'blank',
                    message: 'Indica el nombre de tu protectora.',
                }
                : null,
        );

        required(path.nif, {
            message: 'Indica el NIF de tu protectora.',
        });

        validate(path.nif, ({ value }) =>
            value() &&
            !/^[A-Z0-9]{9}$/.test(value().trim().toUpperCase())
                ? {
                    kind: 'invalidNif',
                    message: 'Revisa el NIF. Debe contener 9 letras o números en total.',
                }
                : null,
        );

        required(path.registrationNumber, {
            message: 'Indica el número de registro de tu protectora.',
        });

        validate(path.registrationNumber, ({ value }) =>
            value() && !value().trim()
                ? {
                    kind: 'blank',
                    message: 'Escribe un número de registro válido.',
                }
                : null,
        );

        required(path.contactEmail, {
            message: 'Indica un correo de contacto para tu protectora.',
        });

        email(path.contactEmail, {
            message: 'Revisa el correo de contacto, parece que hay algún error.',
        });

        required(path.contactPhone, {
            message: 'Indica un teléfono de contacto.',
        });

        validate(path.contactPhone, ({ value }) =>
            value() &&
            !/^\+?[0-9](?:[ -]?[0-9]){6,14}$/.test(value().trim())
                ? {
                    kind: 'invalidPhone',
                    message: 'Revisa el número de teléfono.',
                }
                : null,
        );

        required(path.shelterLocality, {
            message: '¿En qué localidad se encuentra tu protectora?',
        });

        validate(path.shelterLocality, ({ value }) =>
            value() && !value().trim()
                ? {
                    kind: 'blank',
                    message: 'Indica una localidad válida.',
                }
                : null,
        );

        // Optional website

        validate(path.website, ({ value }) => {
            const website = value().trim();

            if (!website) {
                return null;
            }

            try {
                const url = new URL(website);

                if (
                    url.protocol === 'https:' ||
                    url.protocol === 'http:'
                ) {
                    return null;
                }
            } catch {
                // Invalid URL
            }

            return {
                kind: 'invalidWebsite',
                message: 'Revisa la dirección web. Debe comenzar por https:// o http://.',
            };
        });

        // Terms and conditions

        validate(path.acceptTerms, ({ value }) =>
            value()
                ? null
                : {
                    kind: 'termsRequired',
                    message: 'Para continuar, acepta los términos y condiciones.',
                },
        );
    });

    // Registration

    async onSubmit(event: Event): Promise<void> {
        event.preventDefault();

        if (
            this.registerForm().submitting() ||
            this.authService.isInitializing() ||
            this.retryingVerification() ||
            this.result()
        ) {
            return;
        }

        this.errorMessage.set('');
        this.registerForm().markAsTouched();

        await submit(this.registerForm, {
            action: async () => {
                const data = this.model();

                this.busyChange.emit(true);

                try {
                    const result =
                        await this.registrationService.registerShelter({
                            firstName: data.firstName,
                            lastName: data.lastName,
                            locality: data.locality,
                            email: data.email,
                            password: data.password,
                            shelterName: data.shelterName,
                            nif: data.nif,
                            registrationNumber: data.registrationNumber,
                            contactEmail: data.contactEmail,
                            contactPhone: data.contactPhone,
                            shelterLocality: data.shelterLocality,
                            website: data.website,
                            publicAddress: data.publicAddress,
                            acceptTerms: data.acceptTerms,
                        });

                    this.result.set(result);

                    this.model.update((current) => ({
                        ...current,
                        password: '',
                        confirmPassword: '',
                    }));
                } catch (error) {
                    this.errorMessage.set(
                        this.getErrorMessage(error),
                    );
                } finally {
                    this.busyChange.emit(false);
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
            this.retryingVerification()
        ) {
            return;
        }

        if (
            !user ||
            user.email?.trim().toLowerCase() !== result.profile.email
        ) {
            this.errorMessage.set(
                'Tu sesión no está disponible. Vuelve a iniciar sesión para continuar.',
            );

            return;
        }

        this.retryingVerification.set(true);
        this.errorMessage.set('');
        this.busyChange.emit(true);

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
                'No hemos podido reenviar el correo. Inténtalo de nuevo en unos instantes.',
            );
        } finally {
            this.retryingVerification.set(false);
            this.busyChange.emit(false);
        }
    }

    // Error handling

    private getErrorMessage(error: unknown): string {
        if (error instanceof HttpErrorResponse) {
            if (error.status === 409) {
                return 'Ya existe una cuenta o protectora con estos datos. Revísalos antes de continuar.';
            }

            if (error.status === 400) {
                return 'Algunos datos no son válidos. Revísalos e inténtalo de nuevo.';
            }

            return 'No hemos podido registrar tu protectora. Inténtalo de nuevo en unos instantes.';
        }

        if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error
        ) {
            switch (error.code) {
                case 'auth/email-already-in-use':
                    return 'Este correo ya está registrado. Si tienes una cuenta, puedes iniciar sesión.';

                case 'auth/weak-password':
                case 'auth/password-does-not-meet-requirements':
                    return 'Necesitamos una contraseña más segura para proteger tu cuenta.';

                case 'auth/network-request-failed':
                    return 'Parece que hay un problema de conexión. Revisa tu conexión a Internet e inténtalo de nuevo.';

                case 'auth/too-many-requests':
                    return 'Has realizado varios intentos. Espera un momento antes de volver a intentarlo.';
            }
        }

        if (
            error instanceof Error &&
            error.message === 'Another account is already authenticated'
        ) {
            return 'Ya tienes otra sesión abierta. Ciérrala antes de crear una nueva cuenta.';
        }

        return 'Algo no ha salido como esperábamos. Inténtalo de nuevo en unos instantes.';
    }
}