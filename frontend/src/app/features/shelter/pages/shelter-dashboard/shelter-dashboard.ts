import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { SessionService } from '../../../../core/services/session';

@Component({
    selector: 'app-shelter-dashboard',
    imports: [RouterLink],
    templateUrl: './shelter-dashboard.html',
    styleUrl: './shelter-dashboard.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShelterDashboard {
    private readonly sessionService = inject(SessionService);

    readonly shelter = computed(
        () => this.sessionService.profile()?.shelter ?? null,
    );

    readonly refreshing = signal(false);
    readonly errorMessage = signal('');

    async refreshStatus(): Promise<void> {
        if (this.refreshing()) {
            return;
        }

        this.refreshing.set(true);
        this.errorMessage.set('');

        try {
            await this.sessionService.refreshProfile();
        } catch {
            this.errorMessage.set(
                'No hemos podido actualizar el estado de tu protectora. Inténtalo nuevamente.',
            );
        } finally {
            this.refreshing.set(false);
        }
    }
}