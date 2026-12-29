import {
    ComponentFixture,
    TestBed,
} from '@angular/core/testing';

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

    beforeEach(async () => {
        vi.resetAllMocks();

        catalogueServiceMock.getAvailableCats
            .mockResolvedValue([availableCat]);

        await TestBed.configureTestingModule({
            imports: [CatList],
            providers: [
                {
                    provide: CatCatalogueService,
                    useValue: catalogueServiceMock,
                },
            ],
        }).compileComponents();
    });

    it('should create', async () => {
        await renderCatalogue();

        expect(component).toBeTruthy();
    });

    it('should retrieve available cats on initialization', async () => {
        await renderCatalogue();

        expect(
            catalogueServiceMock.getAvailableCats,
        ).toHaveBeenCalledTimes(1);

        expect(component.cats()).toEqual([
            availableCat,
        ]);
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
});