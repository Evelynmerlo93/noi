import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';

import type {
    CatalogueCat,
} from '../models/cat-catalogue';

import type {
    CatDetailData,
} from '../models/cat-detail';

@Injectable({
    providedIn: 'root',
})
export class CatCatalogueService {
    private readonly http = inject(HttpClient);

    private readonly apiUrl =
        environment.apiUrl.replace(/\/+$/, '');

    getAvailableCats(): Promise<CatalogueCat[]> {
        return firstValueFrom(
            this.http.get<CatalogueCat[]>(
                `${this.apiUrl}/cats`,
            ),
        );
    }

    getCatById(id: string): Promise<CatDetailData> {
        return firstValueFrom(
            this.http.get<CatDetailData>(
                `${this.apiUrl}/cats/${encodeURIComponent(id)}`,
            ),
        );
    }
}