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

import type {
    CatDetailData,
} from '../models/cat-detail';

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

    const catDetail: CatDetailData = {
        ...availableCat,
        weight: 4,
        story: 'Mimi busca una familia.',
        personalityNotes: 'Le gusta estar acompañado.',
        isNeutered: 'YES',
        isVaccinated: 'YES',
        isDewormed: 'YES',
        hasMicrochip: 'UNKNOWN',
        healthNotes: null,
        goodWithCats: 'YES',
        goodWithDogs: 'NO',
        goodWithChildren: 'UNKNOWN',
        status: 'AVAILABLE',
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

    // Public catalogue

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
        'should propagate HTTP error %s when loading the catalogue',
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

    // Cat detail

    it('should retrieve the detail of a cat by its identifier', async () => {
        const result = service.getCatById('cat-123');

        const request = httpMock.expectOne(
            `${apiUrl}/cats/cat-123`,
        );

        expect(request.request.method).toBe('GET');

        request.flush(catDetail);

        await expect(result).resolves.toEqual(catDetail);
    });

    it('should request the correct cat when the identifier changes', async () => {
        const anotherCat: CatDetailData = {
            ...catDetail,
            id: 'cat-456',
            name: 'Luna',
        };

        const result = service.getCatById('cat-456');

        const request = httpMock.expectOne(
            `${apiUrl}/cats/cat-456`,
        );

        expect(request.request.method).toBe('GET');

        request.flush(anotherCat);

        await expect(result).resolves.toEqual(anotherCat);
    });

    it('should encode the cat identifier in the request URL', async () => {
        const id = 'cat/123?example';

        const result = service.getCatById(id);

        const request = httpMock.expectOne(
            `${apiUrl}/cats/cat%2F123%3Fexample`,
        );

        expect(request.request.method).toBe('GET');

        request.flush(catDetail);

        await expect(result).resolves.toEqual(catDetail);
    });

    it.each([
        'AVAILABLE',
        'IN_PROCESS',
        'ADOPTED',
    ] as const)(
        'should preserve the adoption status %s',
        async (status) => {
            const result = service.getCatById('cat-123');

            const request = httpMock.expectOne(
                `${apiUrl}/cats/cat-123`,
            );

            request.flush({
                ...catDetail,
                status,
            });

            await expect(result).resolves.toMatchObject({
                status,
            });
        },
    );

    it('should preserve nullable optional fields', async () => {
        const result = service.getCatById('cat-123');

        const request = httpMock.expectOne(
            `${apiUrl}/cats/cat-123`,
        );

        request.flush({
            ...catDetail,
            weight: null,
            personalityNotes: null,
            healthNotes: null,
        });

        await expect(result).resolves.toMatchObject({
            weight: null,
            personalityNotes: null,
            healthNotes: null,
        });
    });

    it('should propagate a 404 error when the cat is not found', async () => {
        const result = service.getCatById('unknown-cat');

        const assertion = expect(result)
            .rejects.toMatchObject({
                status: 404,
            });

        const request = httpMock.expectOne(
            `${apiUrl}/cats/unknown-cat`,
        );

        request.flush(
            { message: 'Cat not found' },
            {
                status: 404,
                statusText: 'Not Found',
            },
        );

        await assertion;
    });

    it.each([500, 503])(
        'should propagate HTTP error %s when loading the detail',
        async (status) => {
            const result = service.getCatById('cat-123');

            const assertion = expect(result)
                .rejects.toMatchObject({ status });

            const request = httpMock.expectOne(
                `${apiUrl}/cats/cat-123`,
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

    it('should propagate a network error when loading the detail', async () => {
        const result = service.getCatById('cat-123');

        const assertion = expect(result)
            .rejects.toMatchObject({
                status: 0,
            });

        const request = httpMock.expectOne(
            `${apiUrl}/cats/cat-123`,
        );

        request.error(
            new ProgressEvent('error'),
        );

        await assertion;
    });
});