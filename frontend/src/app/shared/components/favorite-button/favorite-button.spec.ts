import { signal } from '@angular/core';

import {
    ComponentFixture,
    TestBed,
} from '@angular/core/testing';

import { Router } from '@angular/router';

import { FavoriteButton } from './favorite-button';

import {
    FavoritesStore,
    type FavoritesStatus,
} from '../../../core/services/favorites-store';

import { SessionService } from '../../../core/services/session';

describe('FavoriteButton', () => {
    let component: FavoriteButton;
    let fixture: ComponentFixture<FavoriteButton>;

    const catId = 'cat-123';
    const catName = 'Mimi';

    const role = signal<string | null>('ADOPTER');
    const sessionLoading = signal(false);

    const canManageFavorites = signal(true);
    const saved = signal(false);
    const pending = signal(false);

    const status = signal<FavoritesStatus>('ready');

    const loadError = signal<string | null>(null);
    const mutationError = signal<string | null>(null);

    const sessionMock = {
        role,
        isLoading: sessionLoading,
    };

    const favoritesStoreMock = {
        canManageFavorites,
        status,
        error: loadError,

        isFavorite: vi.fn(
            (_catId: string) => saved(),
        ),

        isPending: vi.fn(
            (_catId: string) => pending(),
        ),

        errorFor: vi.fn(
            (_catId: string) => mutationError(),
        ),

        toggle: vi.fn(),
        retry: vi.fn(),
    };

    const routerMock = {
        navigate: vi.fn(),
    };

    function getButton(): HTMLButtonElement {
        return fixture.nativeElement.querySelector(
            '.favorite-button',
        );
    }

    beforeEach(async () => {
        vi.clearAllMocks();

        role.set('ADOPTER');
        sessionLoading.set(false);

        canManageFavorites.set(true);
        saved.set(false);
        pending.set(false);

        status.set('ready');

        loadError.set(null);
        mutationError.set(null);

        favoritesStoreMock.toggle
            .mockResolvedValue(undefined);

        favoritesStoreMock.retry
            .mockResolvedValue(undefined);

        routerMock.navigate
            .mockResolvedValue(true);

        await TestBed.configureTestingModule({
            imports: [FavoriteButton],
            providers: [
                {
                    provide: FavoritesStore,
                    useValue: favoritesStoreMock,
                },
                {
                    provide: SessionService,
                    useValue: sessionMock,
                },
                {
                    provide: Router,
                    useValue: routerMock,
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(
            FavoriteButton,
        );

        component = fixture.componentInstance;

        fixture.componentRef.setInput(
            'catId',
            catId,
        );

        fixture.componentRef.setInput(
            'catName',
            catName,
        );

        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should display an outlined heart when the cat is not saved', () => {
        const button = getButton();

        const path = button.querySelector('path');

        expect(path?.getAttribute('fill'))
            .toBe('none');

        expect(button.classList.contains('is-favorite'))
            .toBe(false);

        expect(button.getAttribute('aria-pressed'))
            .toBe('false');
    });

    it('should display a filled heart when the cat is saved', () => {
        saved.set(true);

        fixture.detectChanges();

        const button = getButton();

        const path = button.querySelector('path');

        expect(path?.getAttribute('fill'))
            .toBe('currentColor');

        expect(button.classList.contains('is-favorite'))
            .toBe(true);

        expect(button.getAttribute('aria-pressed'))
            .toBe('true');
    });

    it('should provide an accessible label containing the cat name', () => {
        expect(
            getButton().getAttribute('aria-label'),
        ).toBe('Favorito: Mimi');
    });

    it('should mark the decorative SVG as hidden from assistive technology', () => {
        const svg = getButton().querySelector('svg');

        expect(svg?.getAttribute('aria-hidden'))
            .toBe('true');

        expect(svg?.getAttribute('focusable'))
            .toBe('false');
    });

    it('should toggle the favorite when an adopter clicks the button', async () => {
        getButton().click();

        await fixture.whenStable();

        expect(favoritesStoreMock.toggle)
            .toHaveBeenCalledExactlyOnceWith(catId);

        expect(routerMock.navigate)
            .not.toHaveBeenCalled();
    });

    it('should allow a saved favorite to be removed', async () => {
        saved.set(true);

        fixture.detectChanges();

        getButton().click();

        await fixture.whenStable();

        expect(favoritesStoreMock.toggle)
            .toHaveBeenCalledExactlyOnceWith(catId);
    });

    it('should redirect anonymous visitors to authentication', async () => {
        role.set(null);
        canManageFavorites.set(false);

        fixture.detectChanges();

        getButton().click();

        await fixture.whenStable();

        expect(routerMock.navigate)
            .toHaveBeenCalledExactlyOnceWith(['/auth']);

        expect(favoritesStoreMock.toggle)
            .not.toHaveBeenCalled();
    });

    it('should redirect adopters without private access to authentication', async () => {
        canManageFavorites.set(false);

        fixture.detectChanges();

        getButton().click();

        await fixture.whenStable();

        expect(routerMock.navigate)
            .toHaveBeenCalledWith(['/auth']);

        expect(favoritesStoreMock.toggle)
            .not.toHaveBeenCalled();
    });

    it.each([
        'SHELTER',
        'ADMIN',
    ])(
        'should hide the button for role %s',
        (userRole) => {
            role.set(userRole);

            fixture.detectChanges();

            expect(
                fixture.nativeElement.querySelector(
                    '.favorite-button',
                ),
            ).toBeNull();
        },
    );

    it('should disable the button while the session is loading', () => {
        sessionLoading.set(true);

        fixture.detectChanges();

        expect(getButton().disabled)
            .toBe(true);
    });

    it.each([
        'idle',
        'loading',
    ] as const)(
        'should disable the button while favorites status is %s',
        (currentStatus) => {
            status.set(currentStatus);

            fixture.detectChanges();

            expect(getButton().disabled)
                .toBe(true);
        },
    );

    it('should disable the button during a pending mutation', async () => {
        pending.set(true);

        fixture.detectChanges();

        const button = getButton();

        expect(button.disabled).toBe(true);

        expect(button.getAttribute('aria-busy'))
            .toBe('true');

        button.click();

        await fixture.whenStable();

        expect(favoritesStoreMock.toggle)
            .not.toHaveBeenCalled();
    });

    it('should display an error when updating the favorite fails', () => {
        mutationError.set(
            'No hemos podido actualizar tus favoritos.',
        );

        fixture.detectChanges();

        const alert =
            fixture.nativeElement.querySelector(
                '[role="alert"]',
            );

        expect(alert.textContent)
            .toContain(
                'No hemos podido actualizar tus favoritos.',
            );
    });

    it('should display a loading error and allow retrying', async () => {
        status.set('error');

        loadError.set(
            'No hemos podido cargar tus favoritos.',
        );

        fixture.detectChanges();

        expect(fixture.nativeElement.textContent)
            .toContain(
                'No hemos podido cargar tus favoritos.',
            );

        expect(getButton().disabled).toBe(false);

        getButton().click();

        await fixture.whenStable();

        expect(favoritesStoreMock.retry)
            .toHaveBeenCalledTimes(1);

        expect(favoritesStoreMock.toggle)
            .not.toHaveBeenCalled();
    });

    it('should stop click propagation to the parent card', async () => {
        const event = new MouseEvent('click', {
            bubbles: true,
        });

        const stopPropagation = vi.spyOn(
            event,
            'stopPropagation',
        );

        await component.toggle(event);

        expect(stopPropagation)
            .toHaveBeenCalledTimes(1);
    });
});