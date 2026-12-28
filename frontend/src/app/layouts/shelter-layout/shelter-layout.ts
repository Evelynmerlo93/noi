import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { LogoutButton } from '../../shared/components/logout-button/logout-button';

@Component({
    selector: 'app-shelter-layout',
    imports: [RouterOutlet, LogoutButton],
    templateUrl: './shelter-layout.html',
    styleUrl: './shelter-layout.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShelterLayout {}