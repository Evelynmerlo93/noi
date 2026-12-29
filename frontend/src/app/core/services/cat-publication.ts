import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';

import type {
    CatPublicationData,
    CatPublicationResult,
} from '../models/cat-publication';

@Injectable({
    providedIn: 'root',
})
export class CatPublicationService {
    private readonly http = inject(HttpClient);

    private readonly apiUrl =
        environment.apiUrl.replace(/\/+$/, '');

    publish(
        data: CatPublicationData,
        photo: File,
    ): Promise<CatPublicationResult> {
        const formData = new FormData();

        formData.append('data', JSON.stringify(data));
        formData.append('photo', photo, photo.name);

        return firstValueFrom(
            this.http.post<CatPublicationResult>(
                `${this.apiUrl}/cats`,
                formData,
            ),
        );
    }
}