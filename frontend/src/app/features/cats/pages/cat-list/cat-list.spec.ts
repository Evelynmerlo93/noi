import {
    ComponentFixture,
    TestBed,
} from '@angular/core/testing';

import { provideRouter } from '@angular/router';

import { CatList } from './cat-list';
import { CatCatalogueService } from '../../../../core/services/cat-catalogue';

import type {
    CatalogueCat,
} from '../../../../core/models/cat-catalogue';

describe('CatList', () => {
    let component: CatList;
    let fixture: ComponentFixture<CatList>;

    const catalogueServiceMock = {
        getAvailableCats: vi.fn(),
    };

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

    function birthDateMonthsAgo(months: number): string {
        const today = new Date();

        return new Date(Date.UTC(
            today.getUTCFullYear(),
            today.getUTCMonth() - months,
            1,
        )).toISOString();
    }

    function createCatalogue(): CatalogueCat[] {
        return [
            {
                ...availableCat,
                birthDate: birthDateMonthsAgo(6),
            },
            {
                ...availableCat,
                id: 'cat-456',
                name: 'Luna',
                birthDate: birthDateMonthsAgo(36),
                sex: 'FEMALE',
                size: 'SMALL',
                personality: ['CALM', 'AFFECTIONATE'],
                activityLevel: 'LOW',
                intakeDate: '2026-12-11T00:00:00.000Z',
                shelter: {
                    id: 'shelter-456',
                    name: 'Protectora Luna',
                    locality: 'Málaga',
                },
            },
            {
                ...availableCat,
                id: 'cat-789',
                name: 'Sol',
                birthDate: birthDateMonthsAgo(108),
                sex: 'MALE',
                size: 'LARGE',
                personality: ['PLAYFUL', 'ACTIVE'],
                activityLevel: 'HIGH',
                intakeDate: '2026-12-12T00:00:00.000Z',
                shelter: {
                    id: 'shelter-789',
                    name: 'Protectora Sol',
                    locality: 'Barcelona',
                },
            },
        ];
    }

    function createComponent(): void {
        fixture = TestBed.createComponent(CatList);
        component = fixture.componentInstance;

        fixture.detectChanges();
    }

    async function renderCatalogue(): Promise<void> {
        createComponent();

        await fixture.whenStable();

        fixture.detectChanges();
    }

    async function renderMultipleCats(): Promise<void> {
        catalogueServiceMock.getAvailableCats
            .mockResolvedValue(createCatalogue());

        await renderCatalogue();
    }

    function searchFor(value: string): void {
        const input = fixture.nativeElement.querySelector(
            'input[type="search"]',
        ) as HTMLInputElement;

        input.value = value;

        input.dispatchEvent(
            new Event('input', { bubbles: true }),
        );

        fixture.detectChanges();
    }

    function selectFilter(
        label: string,
        value: string,
    ): void {
        const fields = Array.from(
            fixture.nativeElement.querySelectorAll(
                'label.filter-field',
            ),
        ) as HTMLLabelElement[];

        const field = fields.find(
            item =>
                item.querySelector('span')?.textContent?.trim() ===
                label,
        );

        const select = field?.querySelector('select');

        if (!select) {
            throw new Error(`Filter not found: ${label}`);
        }

        select.value = value;

        select.dispatchEvent(
            new Event('change', { bubbles: true }),
        );

        fixture.detectChanges();
    }

    function visibleCatNames(): string[] {
        const cards = Array.from(
            fixture.nativeElement.querySelectorAll(
                '.cat-card h2',
            ),
        ) as HTMLElement[];

        return cards.map(
            card => card.textContent?.trim() ?? '',
        );
    }

    beforeEach(async () => {
        vi.resetAllMocks();

        catalogueServiceMock.getAvailableCats
            .mockResolvedValue([availableCat]);

        await TestBed.configureTestingModule({
            imports: [CatList],
            providers: [
                provideRouter([]),
                {
                    provide: CatCatalogueService,
                    useValue: catalogueServiceMock,
                },
            ],
        }).compileComponents();
    });

    // Catalogue

    it('should create', async () => {
        await renderCatalogue();

        expect(component).toBeTruthy();
    });

    it('should retrieve available cats on initialization', async () => {
        await renderCatalogue();

        expect(
            catalogueServiceMock.getAvailableCats,
        ).toHaveBeenCalledTimes(1);

        expect(component.cats()).toEqual([availableCat]);
    });

    it('should display the cat and shelter information', async () => {
        await renderCatalogue();

        const card = fixture.nativeElement.querySelector(
            '.cat-card',
        );

        expect(card).not.toBeNull();
        expect(card.textContent).toContain('Mimi');

        expect(card.textContent).toContain(
            'Protectora Patitas de Luna',
        );

        expect(card.textContent).toContain('Badalona');
        expect(card.textContent).toContain('Macho');
        expect(card.textContent).toContain('Cariñoso');
        expect(card.textContent).toContain('Tranquilo');
    });

    it('should display the cat photograph', async () => {
        await renderCatalogue();

        const photo = fixture.nativeElement.querySelector(
            '.cat-photo',
        ) as HTMLImageElement;

        expect(photo.getAttribute('src'))
            .toBe(availableCat.photoUrl);

        expect(photo.alt).toBe('Fotografía de Mimi');
    });

    // Detail navigation

    it('should provide an accessible link to the cat detail', async () => {
        await renderCatalogue();

        const link = fixture.nativeElement.querySelector(
            '.cat-detail-link',
        ) as HTMLAnchorElement | null;

        expect(link).not.toBeNull();

        expect(link?.getAttribute('href'))
            .toBe('/adoptar/cat-123');

        expect(link?.getAttribute('aria-label'))
            .toBe('Ver ficha de Mimi');
    });

    it('should link each cat to its own detail page', async () => {
        await renderMultipleCats();

        const links = Array.from(
            fixture.nativeElement.querySelectorAll(
                '.cat-detail-link',
            ),
        ) as HTMLAnchorElement[];

        expect(
            links.map(link => link.getAttribute('href')),
        ).toEqual([
            '/adoptar/cat-123',
            '/adoptar/cat-456',
            '/adoptar/cat-789',
        ]);
    });

    // Catalogue states

    it('should display the loading state', async () => {
        let resolveCats!: (cats: CatalogueCat[]) => void;

        catalogueServiceMock.getAvailableCats
            .mockImplementationOnce(
                () => new Promise<CatalogueCat[]>((resolve) => {
                    resolveCats = resolve;
                }),
            );

        createComponent();

        expect(component.loading()).toBe(true);

        expect(fixture.nativeElement.textContent)
            .toContain('Estamos buscando patitas...');

        resolveCats([availableCat]);

        await fixture.whenStable();

        expect(component.loading()).toBe(false);
    });

    it('should display an empty catalogue message', async () => {
        catalogueServiceMock.getAvailableCats
            .mockResolvedValue([]);

        await renderCatalogue();

        expect(fixture.nativeElement.textContent)
            .toContain('Por ahora no hay michis disponibles');

        expect(
            fixture.nativeElement.querySelector('.cat-card'),
        ).toBeNull();
    });

    it('should display an error when the catalogue cannot be loaded', async () => {
        catalogueServiceMock.getAvailableCats
            .mockRejectedValue(new Error('Network error'));

        await renderCatalogue();

        expect(fixture.nativeElement.textContent)
            .toContain('No hemos podido cargar los michis');

        expect(component.loading()).toBe(false);
    });

    it('should retry loading the catalogue', async () => {
        catalogueServiceMock.getAvailableCats
            .mockRejectedValueOnce(new Error('Network error'))
            .mockResolvedValueOnce([availableCat]);

        await renderCatalogue();

        const button = fixture.nativeElement.querySelector(
            '.retry-button',
        ) as HTMLButtonElement;

        button.click();

        await fixture.whenStable();

        fixture.detectChanges();

        expect(
            catalogueServiceMock.getAvailableCats,
        ).toHaveBeenCalledTimes(2);

        expect(component.errorMessage()).toBe('');
        expect(component.cats()).toEqual([availableCat]);
    });

    // Cat characteristics

    it('should identify cats with special needs', async () => {
        catalogueServiceMock.getAvailableCats
            .mockResolvedValue([
                {
                    ...availableCat,
                    hasSpecialNeeds: true,
                },
            ]);

        await renderCatalogue();

        expect(fixture.nativeElement.textContent)
            .toContain('Necesita cuidados especiales');
    });

    it('should identify an estimated birth date', async () => {
        catalogueServiceMock.getAvailableCats
            .mockResolvedValue([
                {
                    ...availableCat,
                    isBirthDateEstimated: true,
                },
            ]);

        await renderCatalogue();

        expect(
            fixture.nativeElement.querySelector('.cat-details')
                .textContent,
        ).toContain('Aprox.');
    });

    it('should calculate the cat age in years', async () => {
        await renderCatalogue();

        const today = new Date();

        const birthDate = new Date(Date.UTC(
            today.getUTCFullYear() - 2,
            today.getUTCMonth(),
            1,
        ));

        expect(component.getAge(birthDate.toISOString()))
            .toBe('2 años');
    });

    it('should handle an invalid birth date', async () => {
        await renderCatalogue();

        expect(component.getAge('invalid-date'))
            .toBe('Edad desconocida');
    });

    it('should handle a future birth date', async () => {
        await renderCatalogue();

        expect(component.getAge('9999-12-31'))
            .toBe('Edad desconocida');
    });

    // Search

    it('should display all cats when no filters are active', async () => {
        await renderMultipleCats();

        expect(component.hasActiveFilters()).toBe(false);

        expect(visibleCatNames()).toEqual([
            'Mimi',
            'Luna',
            'Sol',
        ]);
    });

    it('should search cats by name', async () => {
        await renderMultipleCats();

        searchFor('Mimi');

        expect(visibleCatNames()).toEqual(['Mimi']);
    });

    it('should support partial name searches', async () => {
        await renderMultipleCats();

        searchFor('lun');

        expect(visibleCatNames()).toEqual(['Luna']);
    });

    it('should search cats by shelter locality', async () => {
        await renderMultipleCats();

        searchFor('Barcelona');

        expect(visibleCatNames()).toEqual(['Sol']);
    });

    it('should ignore uppercase letters, accents and surrounding whitespace', async () => {
        await renderMultipleCats();

        searchFor('  MALAGA  ');

        expect(visibleCatNames()).toEqual(['Luna']);
    });

    it('should ignore a search containing only whitespace', async () => {
        await renderMultipleCats();

        searchFor('   ');

        expect(component.hasActiveFilters()).toBe(false);

        expect(visibleCatNames()).toEqual([
            'Mimi',
            'Luna',
            'Sol',
        ]);
    });

    // Individual filters

    it.each([
        ['Sexo', 'MALE', ['Mimi', 'Sol']],
        ['Sexo', 'FEMALE', ['Luna']],
        ['Tamaño', 'SMALL', ['Luna']],
        ['Tamaño', 'MEDIUM', ['Mimi']],
        ['Tamaño', 'LARGE', ['Sol']],
        ['Edad', 'KITTEN', ['Mimi']],
        ['Edad', 'ADULT', ['Luna']],
        ['Edad', 'SENIOR', ['Sol']],
        ['Personalidad', 'CALM', ['Mimi', 'Luna']],
        ['Personalidad', 'PLAYFUL', ['Sol']],
        ['Nivel de actividad', 'LOW', ['Luna']],
        ['Nivel de actividad', 'MEDIUM', ['Mimi']],
        ['Nivel de actividad', 'HIGH', ['Sol']],
    ])(
        'should filter by %s with value %s',
        async (label, value, expectedNames) => {
            await renderMultipleCats();

            selectFilter(label, value);

            expect(visibleCatNames()).toEqual(expectedNames);

            expect(component.hasActiveFilters()).toBe(true);
        },
    );

    it('should exclude invalid birth dates when filtering by age', async () => {
        const cats = createCatalogue();

        cats.push({
            ...availableCat,
            id: 'invalid-age-cat',
            birthDate: 'invalid-date',
        });

        catalogueServiceMock.getAvailableCats
            .mockResolvedValue(cats);

        await renderCatalogue();

        selectFilter('Edad', 'KITTEN');

        expect(
            component.filteredCats().map(cat => cat.id),
        ).toEqual(['cat-123']);
    });

    // Combined filters

    it('should combine multiple filters', async () => {
        await renderMultipleCats();

        selectFilter('Sexo', 'MALE');
        selectFilter('Tamaño', 'LARGE');
        selectFilter('Nivel de actividad', 'HIGH');

        expect(visibleCatNames()).toEqual(['Sol']);
    });

    it('should combine search and filters', async () => {
        await renderMultipleCats();

        searchFor('malaga');

        selectFilter('Sexo', 'FEMALE');
        selectFilter('Personalidad', 'CALM');

        expect(visibleCatNames()).toEqual(['Luna']);
    });

    it('should display a message when no cats match the filters', async () => {
        await renderMultipleCats();

        selectFilter('Sexo', 'FEMALE');
        selectFilter('Tamaño', 'LARGE');

        expect(visibleCatNames()).toEqual([]);

        expect(fixture.nativeElement.textContent)
            .toContain('No encontramos michis con estos filtros');

        expect(fixture.nativeElement.textContent)
            .not.toContain('Por ahora no hay michis disponibles');
    });

    it('should update the results counter after filtering', async () => {
        await renderMultipleCats();

        searchFor('Mimi');

        const summary = fixture.nativeElement.querySelector(
            '.catalogue-summary',
        );

        expect(summary.textContent)
            .toContain('1 michi disponible');
    });

    // Reset

    it('should clear all filters and restore the catalogue', async () => {
        await renderMultipleCats();

        searchFor('Mimi');
        selectFilter('Sexo', 'MALE');
        selectFilter('Tamaño', 'MEDIUM');
        selectFilter('Edad', 'KITTEN');
        selectFilter('Personalidad', 'CALM');
        selectFilter('Nivel de actividad', 'MEDIUM');

        const button = fixture.nativeElement.querySelector(
            '.clear-filters',
        ) as HTMLButtonElement;

        button.click();

        fixture.detectChanges();

        expect(component.searchText()).toBe('');
        expect(component.sexFilter()).toBe('');
        expect(component.sizeFilter()).toBe('');
        expect(component.ageFilter()).toBe('');
        expect(component.personalityFilter()).toBe('');
        expect(component.activityFilter()).toBe('');

        expect(component.hasActiveFilters()).toBe(false);

        expect(visibleCatNames()).toEqual([
            'Mimi',
            'Luna',
            'Sol',
        ]);

        const input = fixture.nativeElement.querySelector(
            'input[type="search"]',
        ) as HTMLInputElement;

        expect(input.value).toBe('');

        const selects = Array.from(
            fixture.nativeElement.querySelectorAll(
                '.filter-grid select',
            ),
        ) as HTMLSelectElement[];

        expect(
            selects.every(select => select.value === ''),
        ).toBe(true);
    });

    it('should reset filters from the no-results state', async () => {
        await renderMultipleCats();

        searchFor('Unknown cat');

        expect(visibleCatNames()).toEqual([]);

        const button = fixture.nativeElement.querySelector(
            '.catalogue-state .retry-button',
        ) as HTMLButtonElement;

        button.click();

        fixture.detectChanges();

        expect(visibleCatNames()).toEqual([
            'Mimi',
            'Luna',
            'Sol',
        ]);
    });

    // Priority and HTTP requests

    it('should preserve the original catalogue order when filtering', async () => {
        await renderMultipleCats();

        selectFilter('Sexo', 'MALE');

        expect(visibleCatNames()).toEqual([
            'Mimi',
            'Sol',
        ]);
    });

    it('should filter locally without making additional HTTP requests', async () => {
        await renderMultipleCats();

        searchFor('Mimi');
        selectFilter('Sexo', 'MALE');
        selectFilter('Tamaño', 'MEDIUM');

        component.clearFilters();

        fixture.detectChanges();

        expect(
            catalogueServiceMock.getAvailableCats,
        ).toHaveBeenCalledTimes(1);
    });
});