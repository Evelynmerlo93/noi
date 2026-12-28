import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { LogoutButton } from '../../shared/components/logout-button/logout-button';

@Component({
    selector: 'app-admin-layout',
    imports: [RouterOutlet, LogoutButton],
    templateUrl: './admin-layout.html',
    styleUrl: './admin-layout.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLayout {}