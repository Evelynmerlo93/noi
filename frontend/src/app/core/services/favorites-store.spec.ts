import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { FavoritesStore } from './favorites-store';
import { FavoritesService } from './favorites';
import { SessionService } from './session';

describe('FavoritesStore', () => {
    let store: FavoritesStore;

    const catId = 'cat-123';
    const anotherCatId = 'cat-456';

    const user = signal<{ uid: string } | null>(null);
    const role = signal<string | null>(null);
    const canAccess = signal(false);

    const sessionMock = {
        user,
        role,
        canAccessPrivateRoutes: canAccess,
    };

    const favoritesServiceMock = {
        getFavorites: vi.fn(),
        addFavorite: vi.fn(),
        removeFavorite: vi.fn(),
    };

    async function flushEffects(): Promise<void> {
        TestBed.tick();

        await Promise.resolve();

        TestBed.tick();
    }

    async function signIn(
        uid = 'adopter-123',
        userRole = 'ADOPTER',
    ): Promise<void> {
        user.set({ uid });
        role.set(userRole);
        canAccess.set(true);

        await flushEffects();
    }

    function signOut(): void {
        user.set(null);
        role.set(null);
        canAccess.set(false);
    }

    beforeEach(() => {
        vi.resetAllMocks();

        signOut();

        favoritesServiceMock.getFavorites
            .mockResolvedValue([]);

        favoritesServiceMock.addFavorite
            .mockResolvedValue({
                catId,
                isFavorite: true,
            });

        favoritesServiceMock.removeFavorite
            .mockResolvedValue(undefined);

        TestBed.configureTestingModule({
            providers: [
                FavoritesStore,
                {
                    provide: FavoritesService,
                    useValue: favoritesServiceMock,
                },
                {
                    provide: SessionService,
                    useValue: sessionMock,
                },
            ],
        });

        store = TestBed.inject(FavoritesStore);
    });

    it('should be created', () => {
        expect(store).toBeTruthy();
    });

    it('should not load favorites for anonymous visitors', async () => {
        await flushEffects();

        expect(store.favoriteIds().size)
            .toBe(0);

        expect(store.canManageFavorites())
            .toBe(false);

        expect(favoritesServiceMock.getFavorites)
            .not.toHaveBeenCalled();
    });

    it('should load favorites when an adopter signs in', async () => {
        favoritesServiceMock.getFavorites
            .mockResolvedValue([
                { catId },
            ]);

        await signIn();

        expect(store.isFavorite(catId))
            .toBe(true);

        expect(store.count()).toBe(1);

        expect(store.status()).toBe('ready');

        expect(favoritesServiceMock.getFavorites)
            .toHaveBeenCalledTimes(1);
    });

    it('should keep unique cat identifiers', async () => {
        favoritesServiceMock.getFavorites
            .mockResolvedValue([
                { catId },
                { catId },
                { catId: anotherCatId },
            ]);

        await signIn();

        expect(store.count()).toBe(2);

        expect(store.isFavorite(catId))
            .toBe(true);

        expect(store.isFavorite(anotherCatId))
            .toBe(true);
    });

    it.each([
        'SHELTER',
        'ADMIN',
    ])(
        'should not load favorites for role %s',
        async (userRole) => {
            await signIn(
                'user-123',
                userRole,
            );

            expect(store.canManageFavorites())
                .toBe(false);

            expect(favoritesServiceMock.getFavorites)
                .not.toHaveBeenCalled();
        },
    );

    it('should not load favorites when private access is unavailable', async () => {
        user.set({
            uid: 'adopter-123',
        });

        role.set('ADOPTER');
        canAccess.set(false);

        await flushEffects();

        expect(store.canManageFavorites())
            .toBe(false);

        expect(favoritesServiceMock.getFavorites)
            .not.toHaveBeenCalled();
    });

    it('should add a cat to favorites', async () => {
        await signIn();

        await store.toggle(catId);

        expect(favoritesServiceMock.addFavorite)
            .toHaveBeenCalledExactlyOnceWith(catId);

        expect(store.isFavorite(catId))
            .toBe(true);

        expect(store.count()).toBe(1);
    });

    it('should remove a saved cat from favorites', async () => {
        favoritesServiceMock.getFavorites
            .mockResolvedValue([{ catId }]);

        await signIn();

        await store.toggle(catId);

        expect(favoritesServiceMock.removeFavorite)
            .toHaveBeenCalledExactlyOnceWith(catId);

        expect(store.isFavorite(catId))
            .toBe(false);

        expect(store.count()).toBe(0);
    });

    it('should not update the state before the request succeeds', async () => {
        await signIn();

        let resolve!: (value: {
            catId: string;
            isFavorite: boolean;
        }) => void;

        favoritesServiceMock.addFavorite
            .mockImplementationOnce(
                () => new Promise(resolvePromise => {
                    resolve = resolvePromise;
                }),
            );

        const operation = store.toggle(catId);

        expect(store.isPending(catId))
            .toBe(true);

        expect(store.isFavorite(catId))
            .toBe(false);

        resolve({
            catId,
            isFavorite: true,
        });

        await operation;

        expect(store.isFavorite(catId))
            .toBe(true);

        expect(store.isPending(catId))
            .toBe(false);
    });

    it('should prevent multiple simultaneous requests for the same cat', async () => {
        await signIn();

        let resolve!: (value: {
            catId: string;
            isFavorite: boolean;
        }) => void;

        favoritesServiceMock.addFavorite
            .mockImplementationOnce(
                () => new Promise(resolvePromise => {
                    resolve = resolvePromise;
                }),
            );

        const firstOperation =
            store.toggle(catId);

        await store.toggle(catId);

        expect(favoritesServiceMock.addFavorite)
            .toHaveBeenCalledTimes(1);

        resolve({
            catId,
            isFavorite: true,
        });

        await firstOperation;

        expect(store.isPending(catId))
            .toBe(false);
    });

    it('should preserve the previous state when adding fails', async () => {
        await signIn();

        favoritesServiceMock.addFavorite
            .mockRejectedValueOnce(
                new Error('Network error'),
            );

        await store.toggle(catId);

        expect(store.isFavorite(catId))
            .toBe(false);

        expect(store.errorFor(catId))
            .not.toBeNull();

        expect(store.isPending(catId))
            .toBe(false);
    });

    it('should preserve the previous state when removing fails', async () => {
        favoritesServiceMock.getFavorites
            .mockResolvedValue([{ catId }]);

        await signIn();

        favoritesServiceMock.removeFavorite
            .mockRejectedValueOnce(
                new Error('Network error'),
            );

        await store.toggle(catId);

        expect(store.isFavorite(catId))
            .toBe(true);

        expect(store.errorFor(catId))
            .not.toBeNull();

        expect(store.isPending(catId))
            .toBe(false);
    });

    it('should display an error when loading fails', async () => {
        favoritesServiceMock.getFavorites
            .mockRejectedValueOnce(
                new Error('Network error'),
            );

        await signIn();

        expect(store.status())
            .toBe('error');

        expect(store.error())
            .not.toBeNull();
    });

    it('should retry loading favorites after an error', async () => {
        favoritesServiceMock.getFavorites
            .mockRejectedValueOnce(
                new Error('Network error'),
            )
            .mockResolvedValueOnce([{ catId }]);

        await signIn();

        await store.retry();

        expect(store.status()).toBe('ready');

        expect(store.isFavorite(catId))
            .toBe(true);

        expect(store.error()).toBeNull();

        expect(favoritesServiceMock.getFavorites)
            .toHaveBeenCalledTimes(2);
    });

    it('should clear favorites immediately when the user signs out', async () => {
        favoritesServiceMock.getFavorites
            .mockResolvedValue([{ catId }]);

        await signIn();

        expect(store.count()).toBe(1);

        signOut();

        expect(store.count()).toBe(0);

        expect(store.isFavorite(catId))
            .toBe(false);

        await flushEffects();

        expect(store.status()).toBe('idle');
    });

    it('should load independent favorites when switching accounts', async () => {
        favoritesServiceMock.getFavorites
            .mockResolvedValueOnce([{ catId }])
            .mockResolvedValueOnce([
                { catId: anotherCatId },
            ]);

        await signIn('adopter-1');

        expect(store.isFavorite(catId))
            .toBe(true);

        user.set({ uid: 'adopter-2' });

        expect(store.count()).toBe(0);

        await flushEffects();

        expect(store.isFavorite(catId))
            .toBe(false);

        expect(store.isFavorite(anotherCatId))
            .toBe(true);
    });

    it('should ignore an outdated loading response after switching accounts', async () => {
        let resolveOldRequest!: (
            value: Array<{ catId: string }>
        ) => void;

        favoritesServiceMock.getFavorites
            .mockImplementationOnce(
                () => new Promise(resolve => {
                    resolveOldRequest = resolve;
                }),
            )
            .mockResolvedValueOnce([
                { catId: anotherCatId },
            ]);

        await signIn('adopter-1');

        expect(store.loading()).toBe(true);

        await signIn('adopter-2');

        resolveOldRequest([{ catId }]);

        await flushEffects();

        expect(store.isFavorite(catId))
            .toBe(false);

        expect(store.isFavorite(anotherCatId))
            .toBe(true);
    });

    it('should ignore an outdated mutation after switching accounts', async () => {
        await signIn('adopter-1');

        let resolve!: (value: {
            catId: string;
            isFavorite: boolean;
        }) => void;

        favoritesServiceMock.addFavorite
            .mockImplementationOnce(
                () => new Promise(resolvePromise => {
                    resolve = resolvePromise;
                }),
            );

        const operation = store.toggle(catId);

        await signIn('adopter-2');

        resolve({
            catId,
            isFavorite: true,
        });

        await operation;

        expect(store.isFavorite(catId))
            .toBe(false);

        expect(store.count()).toBe(0);

        expect(store.isPending(catId))
            .toBe(false);
    });

    it('should not modify favorites for anonymous visitors', async () => {
        await flushEffects();

        await store.toggle(catId);

        expect(favoritesServiceMock.addFavorite)
            .not.toHaveBeenCalled();

        expect(favoritesServiceMock.removeFavorite)
            .not.toHaveBeenCalled();
    });
});