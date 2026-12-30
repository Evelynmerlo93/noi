import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import {
    HttpTestingController,
    provideHttpClientTesting,
} from '@angular/common/http/testing';

import { FavoritesService } from './favorites';
import { environment } from '../../../environments/environment';

import type {
    Favorite,
} from '../models/favorite';

describe('FavoritesService', () => {
    let service: FavoritesService;
    let httpMock: HttpTestingController;

    const apiUrl =
        environment.apiUrl.replace(/\/+$/, '');

    const catId =
        'd0100d44-cecb-44e7-adac-0e8c27613740';

    const favorite: Favorite = {
        catId,
        createdAt: '2026-12-30T00:00:00.000Z',
        cat: {
            id: catId,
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
            status: 'AVAILABLE',
            shelter: {
                id: 'shelter-123',
                name: 'Protectora Patitas de Luna',
                locality: 'Badalona',
            },
        },
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
            ],
        });

        service = TestBed.inject(FavoritesService);

        httpMock = TestBed.inject(
            HttpTestingController,
        );
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('getFavorites', () => {
        it('should retrieve the adopter favorites', async () => {
            const result = service.getFavorites();

            const request = httpMock.expectOne(
                `${apiUrl}/favorites`,
            );

            expect(request.request.method)
                .toBe('GET');

            request.flush([favorite]);

            await expect(result)
                .resolves.toEqual([favorite]);
        });

        it('should return an empty favorites list', async () => {
            const result = service.getFavorites();

            const request = httpMock.expectOne(
                `${apiUrl}/favorites`,
            );

            request.flush([]);

            await expect(result)
                .resolves.toEqual([]);
        });

        it.each([
            'IN_PROCESS',
            'ADOPTED',
        ] as const)(
            'should preserve cats with status %s',
            async (status) => {
                const savedFavorite: Favorite = {
                    ...favorite,
                    cat: {
                        ...favorite.cat,
                        status,
                    },
                };

                const result = service.getFavorites();

                const request = httpMock.expectOne(
                    `${apiUrl}/favorites`,
                );

                request.flush([savedFavorite]);

                await expect(result)
                    .resolves.toEqual([savedFavorite]);
            },
        );

        it.each([401, 403, 500])(
            'should propagate HTTP error %s',
            async (status) => {
                const result = service.getFavorites();

                const assertion = expect(result)
                    .rejects.toMatchObject({ status });

                const request = httpMock.expectOne(
                    `${apiUrl}/favorites`,
                );

                request.flush(
                    { message: 'Request failed' },
                    {
                        status,
                        statusText: 'Request failed',
                    },
                );

                await assertion;
            },
        );
    });

    describe('addFavorite', () => {
        it('should send a PUT request to add a favorite', async () => {
            const result = service.addFavorite(catId);

            const request = httpMock.expectOne(
                `${apiUrl}/favorites/${catId}`,
            );

            expect(request.request.method)
                .toBe('PUT');

            expect(request.request.body)
                .toEqual({});

            request.flush({
                catId,
                isFavorite: true,
            });

            await expect(result)
                .resolves.toEqual({
                    catId,
                    isFavorite: true,
                });
        });

        it('should encode the cat identifier', async () => {
            const identifier = 'cat/123';

            const result =
                service.addFavorite(identifier);

            const request = httpMock.expectOne(
                `${apiUrl}/favorites/cat%2F123`,
            );

            request.flush({
                catId: identifier,
                isFavorite: true,
            });

            await expect(result)
                .resolves.toEqual({
                    catId: identifier,
                    isFavorite: true,
                });
        });

        it.each([401, 403, 404, 500])(
            'should propagate HTTP error %s',
            async (status) => {
                const result =
                    service.addFavorite(catId);

                const assertion = expect(result)
                    .rejects.toMatchObject({ status });

                const request = httpMock.expectOne(
                    `${apiUrl}/favorites/${catId}`,
                );

                request.flush(
                    { message: 'Request failed' },
                    {
                        status,
                        statusText: 'Request failed',
                    },
                );

                await assertion;
            },
        );
    });

    describe('removeFavorite', () => {
        it('should send a DELETE request to remove a favorite', async () => {
            const result =
                service.removeFavorite(catId);

            const request = httpMock.expectOne(
                `${apiUrl}/favorites/${catId}`,
            );

            expect(request.request.method)
                .toBe('DELETE');

            request.flush(null, {
                status: 204,
                statusText: 'No Content',
            });

            await result;
        });

        it('should encode the cat identifier', async () => {
            const result =
                service.removeFavorite('cat/123');

            const request = httpMock.expectOne(
                `${apiUrl}/favorites/cat%2F123`,
            );

            expect(request.request.method)
                .toBe('DELETE');

            request.flush(null, {
                status: 204,
                statusText: 'No Content',
            });

            await result;
        });

        it.each([401, 403, 500])(
            'should propagate HTTP error %s',
            async (status) => {
                const result =
                    service.removeFavorite(catId);

                const assertion = expect(result)
                    .rejects.toMatchObject({ status });

                const request = httpMock.expectOne(
                    `${apiUrl}/favorites/${catId}`,
                );

                request.flush(
                    { message: 'Request failed' },
                    {
                        status,
                        statusText: 'Request failed',
                    },
                );

                await assertion;
            },
        );
    });
});