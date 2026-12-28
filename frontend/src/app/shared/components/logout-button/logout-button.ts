import {
    ChangeDetectionStrategy,
    Component,
    inject,
    signal
} from '@angular/core';
import { Router } from '@angular/router';

import { SessionService } from '../../../core/services/session';

@Component({
    selector: 'app-logout-button',
    imports: [],
    templateUrl: './logout-button.html',
    styleUrl: './logout-button.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoutButton {
    private readonly sessionService = inject(SessionService);
    private readonly router = inject(Router);

    readonly isLoggingOut = signal(false);
    readonly errorMessage = signal('');

    async logout(): Promise<void> {
        if (this.isLoggingOut()) {
            return;
        }

        this.isLoggingOut.set(true);
        this.errorMessage.set('');

        try {
            await this.sessionService.logout();
        } catch {
            this.errorMessage.set(
                'No se ha podido cerrar sesión. Inténtalo nuevamente.'
            );
            this.isLoggingOut.set(false);
            return;
        }

        try {
            const navigated = await this.router.navigate(
                ['/auth'],
                { replaceUrl: true }
            );

            if (!navigated) {
                this.errorMessage.set(
                    'La sesión se ha cerrado, pero no se ha podido cambiar de página.'
                );
            }
        } catch {
            this.errorMessage.set(
                'La sesión se ha cerrado, pero no se ha podido cambiar de página.'
            );
        } finally {
            this.isLoggingOut.set(false);
        }
    }
}