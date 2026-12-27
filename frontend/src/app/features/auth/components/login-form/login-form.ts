import {
    ChangeDetectionStrategy,
    Component,
    inject,
    signal,
} from '@angular/core';
import {
    email,
    form,
    FormField,
    required,
    submit,
} from '@angular/forms/signals';
import { Router } from '@angular/router';

import { AuthService } from '../../../../core/services/auth';
import { SessionService } from '../../../../core/services/session';
import type { UserRole } from '../../../../core/services/profile';

interface LoginData {
    email: string;
    password: string;
}

@Component({
    selector: 'app-login-form',
    imports: [FormField],
    templateUrl: './login-form.html',
    styleUrl: './login-form.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginForm {
    private readonly sessionService = inject(SessionService);
    private readonly router = inject(Router);

    protected readonly authService = inject(AuthService);

    readonly showPassword = signal(false);
    readonly errorMessage = signal('');

    readonly model = signal<LoginData>({
        email: '',
        password: '',
    });

    readonly loginForm = form(this.model, (path) => {
        required(path.email, {
            message: 'Introduce tu correo electrónico.',
        });

        email(path.email, {
            message: 'Introduce un correo electrónico válido.',
        });

        required(path.password, {
            message: 'Introduce tu contraseña.',
        });
    });

    togglePassword(): void {
        this.showPassword.update((visible) => !visible);
    }

    async onSubmit(event: Event): Promise<void> {
        event.preventDefault();

        if (
            this.loginForm().submitting() ||
            this.authService.isInitializing()
        ) {
            return;
        }

        this.errorMessage.set('');
        this.loginForm().markAsTouched();

        await submit(this.loginForm, {
            action: async () => {
                const { email, password } = this.model();

                let role: UserRole;

                try {
                    const profile = await this.sessionService.login(
                        email,
                        password,
                    );

                    role = profile.role;
                } catch {
                    this.errorMessage.set(
                        'No se ha podido iniciar sesión. Comprueba tus datos e inténtalo nuevamente.',
                    );

                    return;
                }

                this.model.update((current) => ({
                    ...current,
                    password: '',
                }));

                try {
                    const navigated = await this.redirectByRole(role);

                    if (!navigated) {
                        this.errorMessage.set(
                            'No se ha podido acceder a tu espacio.',
                        );
                    }
                } catch {
                    this.errorMessage.set(
                        'No se ha podido acceder a tu espacio.',
                    );
                }
            },
        });
    }

    private redirectByRole(role: UserRole): Promise<boolean> {
        switch (role) {
            case 'ADOPTER':
                return this.router.navigate(['/adoptar']);

            case 'SHELTER':
                return this.router.navigate(['/protectora/dashboard']);

            case 'ADMIN':
                return this.router.navigate(['/admin/dashboard']);
        }
    }
}