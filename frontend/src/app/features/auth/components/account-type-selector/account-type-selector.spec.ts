import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccountTypeSelector } from './account-type-selector';

describe('AccountTypeSelector', () => {
    let component: AccountTypeSelector;
    let fixture: ComponentFixture<AccountTypeSelector>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AccountTypeSelector],
        }).compileComponents();

        fixture = TestBed.createComponent(AccountTypeSelector);
        component = fixture.componentInstance;

        fixture.detectChanges();

        await fixture.whenStable();
    });

    function getAdopterButton(): HTMLButtonElement {
        return fixture.nativeElement.querySelector(
            'button.adopter',
        );
    }

    function getShelterButton(): HTMLButtonElement {
        return fixture.nativeElement.querySelector(
            'button.shelter',
        );
    }

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should select adopter by default', () => {
        expect(component.accountType()).toBe('adopter');
    });

    it('should display both account options', () => {
        expect(getAdopterButton().textContent).toContain(
            'Adoptante',
        );

        expect(getShelterButton().textContent).toContain(
            'Protectora',
        );
    });

    it('should select the shelter account type', () => {
        component.selectAccountType('shelter');

        expect(component.accountType()).toBe('shelter');
    });

    it('should allow switching back to adopter', () => {
        component.selectAccountType('shelter');
        component.selectAccountType('adopter');

        expect(component.accountType()).toBe('adopter');
    });

    it('should select shelter when its button is clicked', () => {
        getShelterButton().click();

        fixture.detectChanges();

        expect(component.accountType()).toBe('shelter');
    });

    it('should select adopter when its button is clicked', () => {
        getShelterButton().click();
        getAdopterButton().click();

        fixture.detectChanges();

        expect(component.accountType()).toBe('adopter');
    });

    it('should apply the active class to the selected option', () => {
        expect(
            getAdopterButton().classList.contains('active'),
        ).toBe(true);

        expect(
            getShelterButton().classList.contains('active'),
        ).toBe(false);

        getShelterButton().click();

        fixture.detectChanges();

        expect(
            getAdopterButton().classList.contains('active'),
        ).toBe(false);

        expect(
            getShelterButton().classList.contains('active'),
        ).toBe(true);
    });

    it('should expose the selected option to assistive technologies', () => {
        expect(
            getAdopterButton().getAttribute('aria-pressed'),
        ).toBe('true');

        expect(
            getShelterButton().getAttribute('aria-pressed'),
        ).toBe('false');

        getShelterButton().click();

        fixture.detectChanges();

        expect(
            getAdopterButton().getAttribute('aria-pressed'),
        ).toBe('false');

        expect(
            getShelterButton().getAttribute('aria-pressed'),
        ).toBe('true');
    });

    it('should emit the selected account type when it changes', () => {
        const listener = vi.fn();

        component.accountType.subscribe(listener);

        getShelterButton().click();

        expect(listener).toHaveBeenCalledExactlyOnceWith(
            'shelter',
        );
    });

    it('should accept an account type from the parent component', () => {
        fixture.componentRef.setInput(
            'accountType',
            'shelter',
        );

        fixture.detectChanges();

        expect(component.accountType()).toBe('shelter');

        expect(
            getShelterButton().classList.contains('active'),
        ).toBe(true);
    });

    it('should not submit the parent form when selecting an account type', () => {
        expect(getAdopterButton().type).toBe('button');
        expect(getShelterButton().type).toBe('button');
    });
});