import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
    HttpTestingController,
    provideHttpClientTesting,
} from '@angular/common/http/testing';

import { CatCatalogueService } from './cat-catalogue';
import { environment } from '../../../environments/environment';

import type {
    CatalogueCat,
} from '../models/cat-catalogue';

describe('CatCatalogueService', () => {
    let service: CatCatalogueService;
    let httpMock: HttpTestingController;

    const apiUrl =
        environment.apiUrl.replace(/\/+$/, '');

    const availableCat: CatalogueCat = {
        id: 'cat-123',
        name: 'Mimi',
        birthDate: '2026-04-15T00:00:00.000Z',
        isBirthDateEstimated: false,
        sex: 'MALE',
        size: 'MEDIUM',
        photoUrl: 'https://example.com/mimi.jpg',
        personality: ['AFFECTIONATE', 'CALM'],
        activityLevel: 'MEDIUM',
        hasSpecialNeeds: false,
        intakeDate: '2026-12-10T00:00:00.000Z',
        shelter: {
            id: 'shelter-123',
            name: 'Protectora Patitas de Luna',
            locality: 'Badalona',
        },
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
            ],
        });

        service = TestBed.inject(CatCatalogueService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should retrieve the available cats', async () => {
        const result = service.getAvailableCats();

        const request = httpMock.expectOne(
            `${apiUrl}/cats`,
        );

        expect(request.request.method).toBe('GET');

        request.flush([availableCat]);

        await expect(result).resolves.toEqual([
            availableCat,
        ]);
    });

    it('should return an empty catalogue', async () => {
        const result = service.getAvailableCats();

        const request = httpMock.expectOne(
            `${apiUrl}/cats`,
        );

        request.flush([]);

        await expect(result).resolves.toEqual([]);
    });

    it.each([500, 503])(
        'should propagate HTTP error %s',
        async (status) => {
            const result = service.getAvailableCats();

            const assertion = expect(result)
                .rejects.toMatchObject({ status });

            const request = httpMock.expectOne(
                `${apiUrl}/cats`,
            );

            request.flush(
                { message: 'Server error' },
                {
                    status,
                    statusText: 'Server error',
                },
            );

            await assertion;
        },
    );
});