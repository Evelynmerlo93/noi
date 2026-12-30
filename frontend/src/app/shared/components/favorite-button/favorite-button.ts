import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    input,
} from '@angular/core';

import { Router } from '@angular/router';

import { FavoritesStore } from '../../../core/services/favorites-store';
import { SessionService } from '../../../core/services/session';

@Component({
    selector: 'app-favorite-button',
    imports: [],
    templateUrl: './favorite-button.html',
    styleUrl: './favorite-button.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FavoriteButton {
    private readonly favoritesStore =
        inject(FavoritesStore);

    private readonly sessionService =
        inject(SessionService);

    private readonly router = inject(Router);

    readonly catId = input.required<string>();
    readonly catName = input.required<string>();

    readonly visible = computed(() => {
        const role = this.sessionService.role();

        return role !== 'SHELTER' && role !== 'ADMIN';
    });

    readonly isFavorite = computed(
        () => this.favoritesStore.isFavorite(
            this.catId(),
        ),
    );

    readonly pending = computed(
        () => this.favoritesStore.isPending(
            this.catId(),
        ),
    );

    readonly disabled = computed(() => {
        if (this.sessionService.isLoading()) {
            return true;
        }

        if (!this.favoritesStore.canManageFavorites()) {
            return false;
        }

        const status = this.favoritesStore.status();

        return (
            status === 'idle' ||
            status === 'loading' ||
            this.pending()
        );
    });

    readonly error = computed(
        () => this.favoritesStore.errorFor(
            this.catId(),
        ) ?? this.favoritesStore.error(),
    );

    readonly accessibleLabel = computed(() => {
        if (
            !this.favoritesStore.canManageFavorites()
        ) {
            return `Iniciar sesión para guardar a ${this.catName()}`;
        }

        if (this.favoritesStore.status() === 'error') {
            return 'Reintentar cargar favoritos';
        }

        return `Favorito: ${this.catName()}`;
    });

    readonly tooltip = computed(() => {
        if (
            !this.favoritesStore.canManageFavorites() ||
            this.favoritesStore.status() === 'error'
        ) {
            return this.accessibleLabel();
        }

        return this.isFavorite()
            ? `Quitar a ${this.catName()} de favoritos`
            : `Guardar a ${this.catName()} en favoritos`;
    });

    async toggle(event: MouseEvent): Promise<void> {
        event.stopPropagation();

        if (!this.visible() || this.disabled()) {
            return;
        }

        if (
            !this.favoritesStore.canManageFavorites()
        ) {
            await this.router.navigate(['/auth']);

            return;
        }

        if (this.favoritesStore.status() === 'error') {
            await this.favoritesStore.retry();

            return;
        }

        await this.favoritesStore.toggle(
            this.catId(),
        );
    }
}