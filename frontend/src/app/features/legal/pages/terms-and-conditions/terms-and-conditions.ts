import {
    ChangeDetectionStrategy,
    Component,
} from '@angular/core';

import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-terms-and-conditions',
    imports: [RouterLink],
    templateUrl: './terms-and-conditions.html',
    styleUrl: '../../legal-document.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TermsAndConditions {}