import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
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
}