import {
    inject,
    Injectable,
} from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';

import type {
    Favorite,
    AddFavoriteResponse,
} from '../models/favorite';

@Injectable({
    providedIn: 'root',
})
export class FavoritesService {
    private readonly http = inject(HttpClient);

    private readonly apiUrl =
        environment.apiUrl.replace(/\/+$/, '');

    getFavorites(): Promise<Favorite[]> {
        return firstValueFrom(
            this.http.get<Favorite[]>(
                `${this.apiUrl}/favorites`,
            ),
        );
    }

    addFavorite(
        catId: string,
    ): Promise<AddFavoriteResponse> {
        return firstValueFrom(
            this.http.put<AddFavoriteResponse>(
                `${this.apiUrl}/favorites/${encodeURIComponent(catId)}`,
                {},
            ),
        );
    }

    removeFavorite(
        catId: string,
    ): Promise<void> {
        return firstValueFrom(
            this.http.delete<void>(
                `${this.apiUrl}/favorites/${encodeURIComponent(catId)}`,
            ),
        );
    }
}