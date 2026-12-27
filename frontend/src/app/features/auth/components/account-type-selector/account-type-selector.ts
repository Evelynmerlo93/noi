import {
    ChangeDetectionStrategy,
    Component,
    model,
} from '@angular/core';

export type AccountType = 'adopter' | 'shelter';

@Component({
    selector: 'app-account-type-selector',
    imports: [],
    templateUrl: './account-type-selector.html',
    styleUrl: './account-type-selector.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountTypeSelector {
    readonly accountType = model<AccountType>('adopter');

    selectAccountType(type: AccountType): void {
        this.accountType.set(type);
    }
}