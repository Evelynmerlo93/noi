import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { CatDetail } from './cat-detail';

import { CatCatalogueService } from '../../../../core/services/cat-catalogue';

import type {
    CatDetailData,
} from '../../../../core/models/cat-detail';

@Component({
    template: '',
})
class CatalogueStub {}

describe('CatDetail', () => {
    let harness: RouterTestingHarness;

    const catalogueServiceMock = {
        getCatById: vi.fn(),
    };

    function monthsAgo(months: number): string {
        const today = new Date();

        return new Date(Date.UTC(
            today.getUTCFullYear(),
            today.getUTCMonth() - months,
            1,
        )).toISOString();
    }

    function createCat(
        overrides: Partial<CatDetailData> = {},
    ): CatDetailData {
        return {
            id: 'cat-123',
            name: 'Mimi',
            birthDate: monthsAgo(8),
            isBirthDateEstimated: false,
            sex: 'MALE',
            size: 'MEDIUM',
            weight: 4,
            photoUrl: 'https://example.com/mimi.jpg',
            story: 'Mimi busca una familia que le dé mucho cariño.',
            personality: ['AFFECTIONATE', 'CALM'],
            personalityNotes: 'Le gusta dormir cerca de las personas.',
            activityLevel: 'MEDIUM',
            isNeutered: 'YES',
            isVaccinated: 'YES',
            isDewormed: 'YES',
            hasMicrochip: 'UNKNOWN',
            hasSpecialNeeds: false,
            healthNotes: 'Sin problemas de salud conocidos.',
            goodWithCats: 'YES',
            goodWithDogs: 'NO',
            goodWithChildren: 'UNKNOWN',
            status: 'AVAILABLE',
            intakeDate: new Date().toISOString(),
            shelter: {
                id: 'shelter-123',
                name: 'Protectora Patitas de Luna',
                locality: 'Badalona',
            },
            ...overrides,
        };
    }

    async function renderDetail(
        id = 'cat-123',
    ): Promise<CatDetail> {
        const component = await harness.navigateByUrl(
            `/adoptar/${id}`,
            CatDetail,
        );

        await harness.fixture.whenStable();

        harness.detectChanges();

        return component;
    }

    function page(): HTMLElement {
        const element = harness.routeNativeElement;

        if (!element) {
            throw new Error('Cat detail not rendered');
        }

        return element;
    }

    beforeEach(async () => {
        vi.resetAllMocks();

        catalogueServiceMock.getCatById
            .mockResolvedValue(createCat());

        await TestBed.configureTestingModule({
            providers: [
                provideRouter([
                    {
                        path: 'adoptar',
                        component: CatalogueStub,
                    },
                    {
                        path: 'adoptar/:id',
                        component: CatDetail,
                    },
                ]),
                {
                    provide: CatCatalogueService,
                    useValue: catalogueServiceMock,
                },
            ],
        }).compileComponents();

        harness = await RouterTestingHarness.create();
    });

    // Component and API

    it('should create the cat detail component', async () => {
        const component = await renderDetail();

        expect(component).toBeTruthy();
    });

    it('should request the cat using the route identifier', async () => {
        await renderDetail();

        expect(
            catalogueServiceMock.getCatById,
        ).toHaveBeenCalledExactlyOnceWith('cat-123');
    });

    it('should expose the loaded cat', async () => {
        const component = await renderDetail();

        expect(component.state().kind).toBe('ready');
        expect(component.cat()?.id).toBe('cat-123');
        expect(component.cat()?.name).toBe('Mimi');
    });

    it('should load a different cat when the route changes', async () => {
        const component = await renderDetail();

        catalogueServiceMock.getCatById
            .mockResolvedValueOnce(
                createCat({
                    id: 'cat-456',
                    name: 'Luna',
                }),
            );

        const updatedComponent = await renderDetail('cat-456');

        expect(component).toBe(updatedComponent);

        expect(
            catalogueServiceMock.getCatById,
        ).toHaveBeenLastCalledWith('cat-456');

        expect(updatedComponent.cat()?.name).toBe('Luna');

        expect(page().querySelector('h1')?.textContent)
            .toContain('Luna');
    });

    // Rendering

    it('should display the cat and shelter information', async () => {
        await renderDetail();

        expect(page().querySelector('h1')?.textContent)
            .toContain('Mimi');

        expect(page().textContent)
            .toContain('Protectora Patitas de Luna');

        expect(page().textContent)
            .toContain('Badalona');

        expect(page().textContent)
            .toContain('Macho');

        expect(page().textContent)
            .toContain('Mediano');

        expect(page().textContent)
            .toContain('4 kg');
    });

    it('should display the cat photograph with alternative text', async () => {
        await renderDetail();

        const photo = page().querySelector(
            '.cat-photo',
        ) as HTMLImageElement | null;

        expect(photo).not.toBeNull();

        expect(photo?.getAttribute('src'))
            .toBe('https://example.com/mimi.jpg');

        expect(photo?.alt)
            .toBe('Fotografía de Mimi');
    });

    it('should display the story and personality', async () => {
        await renderDetail();

        expect(page().textContent)
            .toContain('Mimi busca una familia');

        expect(page().textContent)
            .toContain('Cariñoso');

        expect(page().textContent)
            .toContain('Tranquilo');

        expect(page().textContent)
            .toContain('Le gusta dormir cerca de las personas');

        expect(page().textContent)
            .toContain('Medio');
    });

    it('should display health information and compatibility', async () => {
        await renderDetail();

        expect(page().textContent)
            .toContain('Salud y cuidados');

        expect(page().textContent)
            .toContain('Esterilizado');

        expect(page().textContent)
            .toContain('Vacunado');

        expect(page().textContent)
            .toContain('Desparasitado');

        expect(page().textContent)
            .toContain('Microchip');

        expect(page().textContent)
            .toContain('Sin problemas de salud conocidos');

        expect(page().textContent)
            .toContain('Compatibilidad');

        expect(page().textContent)
            .toContain('Otros gatos');

        expect(page().textContent)
            .toContain('Perros');

        expect(page().textContent)
            .toContain('Niños');

        const healthValues = Array.from(
            page().querySelectorAll('.detail-facts dd'),
        ).map(element => element.textContent?.trim());

        expect(healthValues).toEqual([
            'Sí',
            'Sí',
            'Sí',
            'No se sabe',
            'Sí',
            'No',
            'No se sabe',
        ]);
    });

    it('should not display optional notes when they are absent', async () => {
        catalogueServiceMock.getCatById
            .mockResolvedValueOnce(
                createCat({
                    personalityNotes: null,
                    healthNotes: null,
                    weight: null,
                }),
            );

        await renderDetail();

        expect(page().textContent)
            .not.toContain('Le gusta dormir cerca de las personas');

        expect(page().textContent)
            .not.toContain('Sin problemas de salud conocidos');

        expect(page().textContent)
            .not.toContain('Peso:');
    });

    // Age and waiting time

    it('should display the cat age and its kitten category', async () => {
        await renderDetail();

        expect(page().textContent)
            .toContain('8 meses');

        expect(page().querySelector('.age-sticker')?.textContent)
            .toContain('Cachorro');

        expect(
            page().querySelector('.kitten-sticker'),
        ).not.toBeNull();
    });

    it('should indicate an estimated birth date', async () => {
        catalogueServiceMock.getCatById
            .mockResolvedValueOnce(
                createCat({
                    isBirthDateEstimated: true,
                }),
            );

        await renderDetail();

        expect(page().textContent)
            .toContain('Aprox.');
    });

    it('should display the waiting time', async () => {
        await renderDetail();

        expect(
            page().querySelector('.waiting-badge')?.textContent,
        ).toContain('Ha llegado hoy');
    });

    it('should display the adult category', async () => {
        catalogueServiceMock.getCatById
            .mockResolvedValueOnce(
                createCat({
                    birthDate: monthsAgo(36),
                }),
            );

        await renderDetail();

        expect(
            page().querySelector('.adult-sticker'),
        ).not.toBeNull();

        expect(page().querySelector('.age-sticker')?.textContent)
            .toContain('Adulto');
    });

    // Adoption priority

    it('should not prioritize an available kitten without special needs', async () => {
        const component = await renderDetail();

        expect(component.priority()).toBe(false);

        expect(
            page().querySelector('.priority-sticker'),
        ).toBeNull();
    });

    it('should prioritize an available senior cat', async () => {
        catalogueServiceMock.getCatById
            .mockResolvedValueOnce(
                createCat({
                    birthDate: monthsAgo(108),
                }),
            );

        const component = await renderDetail();

        expect(component.priority()).toBe(true);

        expect(
            page().querySelector('.senior-sticker'),
        ).not.toBeNull();

        expect(
            page().querySelector('.priority-sticker'),
        ).not.toBeNull();
    });

    it('should prioritize a cat with special needs', async () => {
        catalogueServiceMock.getCatById
            .mockResolvedValueOnce(
                createCat({
                    hasSpecialNeeds: true,
                }),
            );

        const component = await renderDetail();

        expect(component.priority()).toBe(true);

        expect(
            page().querySelector('.priority-sticker'),
        ).not.toBeNull();

        expect(page().textContent)
            .toContain('Necesita cuidados especiales');
    });

    it('should prioritize a cat waiting for twelve months or more', async () => {
        catalogueServiceMock.getCatById
            .mockResolvedValueOnce(
                createCat({
                    birthDate: monthsAgo(36),
                    intakeDate: monthsAgo(14),
                }),
            );

        const component = await renderDetail();

        expect(component.priority()).toBe(true);

        expect(
            page().querySelector('.priority-sticker'),
        ).not.toBeNull();

        expect(
            page().querySelector('.waiting-badge')?.textContent,
        ).toContain('14 meses esperando');
    });

    // Adoption status

    it('should display the available adoption status', async () => {
        await renderDetail();

        expect(
            page().querySelector('.status-badge')?.textContent,
        ).toContain('Disponible para adoptar');

        expect(
            page().querySelector('.status-badge.available'),
        ).not.toBeNull();
    });

    it('should not display adoption priority for cats in process', async () => {
        catalogueServiceMock.getCatById
            .mockResolvedValueOnce(
                createCat({
                    status: 'IN_PROCESS',
                    birthDate: monthsAgo(108),
                    hasSpecialNeeds: true,
                }),
            );

        const component = await renderDetail();

        expect(component.priority()).toBe(false);

        expect(
            page().querySelector('.priority-sticker'),
        ).toBeNull();

        expect(
            page().querySelector('.status-badge')?.textContent,
        ).toContain('En proceso de adopción');
    });

    it('should not display priority or waiting time for adopted cats', async () => {
        catalogueServiceMock.getCatById
            .mockResolvedValueOnce(
                createCat({
                    status: 'ADOPTED',
                    birthDate: monthsAgo(108),
                    hasSpecialNeeds: true,
                }),
            );

        const component = await renderDetail();

        expect(component.priority()).toBe(false);

        expect(
            page().querySelector('.priority-sticker'),
        ).toBeNull();

        expect(
            page().querySelector('.waiting-badge'),
        ).toBeNull();

        expect(
            page().querySelector('.status-badge')?.textContent,
        ).toContain('Adoptado');
    });

    // Error handling

    it('should display a not-found state when the API returns 404', async () => {
        catalogueServiceMock.getCatById
            .mockRejectedValueOnce(
                new HttpErrorResponse({
                    status: 404,
                    statusText: 'Not Found',
                }),
            );

        const component = await renderDetail();

        expect(component.state().kind).toBe('not-found');
        expect(component.cat()).toBeNull();

        expect(page().textContent)
            .toContain('No encontramos a este michi');

        expect(
            page().querySelector('.cat-detail'),
        ).toBeNull();
    });

    it('should display an error state when the server fails', async () => {
        catalogueServiceMock.getCatById
            .mockRejectedValueOnce(
                new HttpErrorResponse({
                    status: 500,
                    statusText: 'Internal Server Error',
                }),
            );

        const component = await renderDetail();

        expect(component.state().kind).toBe('error');

        expect(page().textContent)
            .toContain('No hemos podido cargar la ficha');
    });

    it('should display an error when the network is unavailable', async () => {
        catalogueServiceMock.getCatById
            .mockRejectedValueOnce(
                new HttpErrorResponse({
                    status: 0,
                    statusText: 'Unknown Error',
                }),
            );

        const component = await renderDetail();

        expect(component.state().kind).toBe('error');
        expect(component.cat()).toBeNull();
    });

    it('should retry loading the cat after an error', async () => {
        catalogueServiceMock.getCatById
            .mockRejectedValueOnce(new Error('Network error'))
            .mockResolvedValueOnce(createCat());

        const component = await renderDetail();

        expect(component.state().kind).toBe('error');

        const button = page().querySelector(
            'button.primary-button',
        ) as HTMLButtonElement;

        button.click();

        await harness.fixture.whenStable();

        harness.detectChanges();

        expect(
            catalogueServiceMock.getCatById,
        ).toHaveBeenCalledTimes(2);

        expect(component.state().kind).toBe('ready');
        expect(component.cat()?.name).toBe('Mimi');
    });

    it('should display the loading state while retrying', async () => {
        catalogueServiceMock.getCatById
            .mockRejectedValueOnce(new Error('Network error'));

        const component = await renderDetail();

        let resolveCat!: (cat: CatDetailData) => void;

        catalogueServiceMock.getCatById
            .mockImplementationOnce(
                () => new Promise<CatDetailData>(resolve => {
                    resolveCat = resolve;
                }),
            );

        component.retry();

        harness.detectChanges();

        expect(component.state().kind).toBe('loading');

        expect(page().textContent)
            .toContain('Estamos preparando su ficha');

        resolveCat(createCat());

        await harness.fixture.whenStable();

        harness.detectChanges();

        expect(component.state().kind).toBe('ready');
    });

    // Navigation

    it('should provide a link back to the catalogue', async () => {
        await renderDetail();

        const link = page().querySelector(
            '.back-link',
        ) as HTMLAnchorElement | null;

        expect(link).not.toBeNull();

        expect(link?.getAttribute('href'))
            .toBe('/adoptar');
    });

    it('should navigate back to the catalogue', async () => {
        await renderDetail();

        const link = page().querySelector(
            '.back-link',
        ) as HTMLAnchorElement;

        link.click();

        await harness.fixture.whenStable();

        harness.detectChanges();

        expect(
            harness.routeDebugElement?.componentInstance,
        ).toBeInstanceOf(CatalogueStub);
    });
});