import {
    computed,
    effect,
    inject,
    Injectable,
    signal,
    untracked,
} from '@angular/core';

import { FavoritesService } from './favorites';
import { SessionService } from './session';

export type FavoritesStatus =
    | 'idle'
    | 'loading'
    | 'ready'
    | 'error';

@Injectable({
    providedIn: 'root',
})
export class FavoritesStore {
    private readonly favoritesService =
        inject(FavoritesService);

    private readonly sessionService =
        inject(SessionService);

    private readonly ownerUid =
        signal<string | null>(null);

    private readonly savedIds =
        signal<ReadonlySet<string>>(new Set());

    private readonly pendingIds =
        signal<ReadonlySet<string>>(new Set());

    private readonly mutationErrors =
        signal<ReadonlyMap<string, string>>(new Map());

    private readonly currentStatus =
        signal<FavoritesStatus>('idle');

    private readonly currentError =
        signal<string | null>(null);

    private generation = 0;

    private readonly activeUid = computed(() => {
        if (
            !this.sessionService.canAccessPrivateRoutes() ||
            this.sessionService.role() !== 'ADOPTER'
        ) {
            return null;
        }

        return this.sessionService.user()?.uid ?? null;
    });

    readonly canManageFavorites = computed(
        () => this.activeUid() !== null,
    );

    private readonly hasCurrentOwner = computed(() => {
        const uid = this.activeUid();

        return uid !== null && uid === this.ownerUid();
    });

    readonly favoriteIds = computed<ReadonlySet<string>>(
        () => this.hasCurrentOwner()
            ? this.savedIds()
            : new Set<string>(),
    );

    readonly count = computed(
        () => this.favoriteIds().size,
    );

    readonly status = computed<FavoritesStatus>(
        () => this.hasCurrentOwner()
            ? this.currentStatus()
            : 'idle',
    );

    readonly loading = computed(
        () => this.status() === 'loading',
    );

    readonly error = computed(
        () => this.hasCurrentOwner()
            ? this.currentError()
            : null,
    );

    constructor() {
        effect(() => {
            const uid = this.activeUid();

            untracked(() => {
                this.syncAccount(uid);
            });
        });
    }

    isFavorite(catId: string): boolean {
        return this.favoriteIds().has(catId);
    }

    isPending(catId: string): boolean {
        return (
            this.hasCurrentOwner() &&
            this.pendingIds().has(catId)
        );
    }

    errorFor(catId: string): string | null {
        if (!this.hasCurrentOwner()) {
            return null;
        }

        return this.mutationErrors().get(catId) ?? null;
    }

    async retry(): Promise<void> {
        const uid = this.activeUid();

        if (
            !uid ||
            !this.hasCurrentOwner() ||
            this.currentStatus() !== 'error'
        ) {
            return;
        }

        await this.loadFavorites(
            uid,
            this.generation,
        );
    }

    async toggle(catId: string): Promise<void> {
        const uid = this.activeUid();

        if (
            !uid ||
            !this.hasCurrentOwner() ||
            this.currentStatus() !== 'ready' ||
            this.isPending(catId)
        ) {
            return;
        }

        const generation = this.generation;
        const wasFavorite = this.isFavorite(catId);

        this.pendingIds.update(ids => {
            const next = new Set(ids);

            next.add(catId);

            return next;
        });

        this.mutationErrors.update(errors => {
            const next = new Map(errors);

            next.delete(catId);

            return next;
        });

        try {
            if (wasFavorite) {
                await this.favoritesService
                    .removeFavorite(catId);
            } else {
                await this.favoritesService
                    .addFavorite(catId);
            }

            if (!this.isCurrent(uid, generation)) {
                return;
            }

            this.savedIds.update(ids => {
                const next = new Set(ids);

                if (wasFavorite) {
                    next.delete(catId);
                } else {
                    next.add(catId);
                }

                return next;
            });
        } catch {
            if (!this.isCurrent(uid, generation)) {
                return;
            }

            this.mutationErrors.update(errors => {
                const next = new Map(errors);

                next.set(
                    catId,
                    'No hemos podido actualizar tus favoritos. Inténtalo de nuevo.',
                );

                return next;
            });
        } finally {
            if (this.isCurrent(uid, generation)) {
                this.pendingIds.update(ids => {
                    const next = new Set(ids);

                    next.delete(catId);

                    return next;
                });
            }
        }
    }

    private syncAccount(uid: string | null): void {
        if (uid === this.ownerUid()) {
            return;
        }

        const generation = ++this.generation;

        this.savedIds.set(new Set());
        this.pendingIds.set(new Set());
        this.mutationErrors.set(new Map());

        this.currentStatus.set('idle');
        this.currentError.set(null);

        this.ownerUid.set(uid);

        if (uid) {
            void this.loadFavorites(uid, generation);
        }
    }

    private async loadFavorites(
        uid: string,
        generation: number,
    ): Promise<void> {
        this.currentStatus.set('loading');
        this.currentError.set(null);

        try {
            const favorites =
                await this.favoritesService.getFavorites();

            if (!this.isCurrent(uid, generation)) {
                return;
            }

            this.savedIds.set(
                new Set(
                    favorites.map(favorite => favorite.catId),
                ),
            );

            this.currentStatus.set('ready');
        } catch {
            if (!this.isCurrent(uid, generation)) {
                return;
            }

            this.currentStatus.set('error');

            this.currentError.set(
                'No hemos podido cargar tus favoritos.',
            );
        }
    }

    private isCurrent(
        uid: string,
        generation: number,
    ): boolean {
        return (
            this.generation === generation &&
            this.ownerUid() === uid &&
            this.activeUid() === uid
        );
    }
}