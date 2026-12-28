import { Component, ChangeDetectionStrategy } from '@angular/core';

import { LogoutButton } from '../../../../shared/components/logout-button/logout-button';

@Component({
    selector: 'app-profile',
    imports: [LogoutButton],
    templateUrl: './profile.html',
    styleUrl: './profile.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile {}