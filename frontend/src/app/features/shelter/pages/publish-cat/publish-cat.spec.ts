import {
    ComponentFixture,
    TestBed,
} from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';

import { PublishCat } from './publish-cat';
import { CatPublicationService } from '../../../../core/services/cat-publication';

import type {
    CatPublicationResult,
} from '../../../../core/models/cat-publication';

describe('PublishCat', () => {
    let component: PublishCat;
    let fixture: ComponentFixture<PublishCat>;

    const publicationServiceMock = {
        publish: vi.fn(),
    };

    const createObjectURL = vi.fn(() => 'blob:cat-preview');
    const revokeObjectURL = vi.fn();

    const publishedCat: CatPublicationResult = {
        id: 'cat-123',
        shelterId: 'shelter-123',
        name: 'Luna',
        photoUrl: 'https://example.com/luna.jpg',
        status: 'AVAILABLE',
    };

    function fillValidForm(): void {
        component.model.update((data) => ({
            ...data,
            name: 'Luna',
            birthDate: '2024-06-15',
            size: 'MEDIUM',
            sex: 'FEMALE',
            story: 'Luna busca una familia que le dé mucho cariño.',
            activityLevel: 'MEDIUM',
            intakeDate: '2025-01-10',
        }));

        fixture.detectChanges();
    }

    function createPhoto(): File {
        return new File(
            ['cat-image'],
            'luna.jpg',
            { type: 'image/jpeg' },
        );
    }

    function selectPhoto(photo: File): HTMLInputElement {
        const input = fixture.nativeElement.querySelector(
            'input[type="file"]',
        ) as HTMLInputElement;

        Object.defineProperty(input, 'files', {
            configurable: true,
            value: [photo],
        });

        input.dispatchEvent(new Event('change'));

        fixture.detectChanges();

        return input;
    }

    function submitForm(): Promise<void> {
        return component.onSubmit(
            new Event('submit', { cancelable: true }),
        );
    }

    beforeEach(async () => {
        vi.resetAllMocks();

        createObjectURL.mockReturnValue('blob:cat-preview');

        vi.stubGlobal(
            'URL',
            class extends URL {
                static override createObjectURL = createObjectURL;
                static override revokeObjectURL = revokeObjectURL;
            },
        );

        publicationServiceMock.publish.mockResolvedValue(
            publishedCat,
        );

        await TestBed.configureTestingModule({
            imports: [PublishCat],
            providers: [
                {
                    provide: CatPublicationService,
                    useValue: publicationServiceMock,
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(PublishCat);
        component = fixture.componentInstance;

        fixture.detectChanges();
    });

    afterEach(() => {
        fixture.destroy();
        vi.unstubAllGlobals();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should display the publication form', () => {
        const content = fixture.nativeElement.textContent;

        expect(content).toContain('Publicar un gato');
        expect(content).toContain('Fotografía');
        expect(content).toContain('Datos básicos');
        expect(content).toContain('Historia y personalidad');
        expect(content).toContain('Salud y cuidados');
        expect(content).toContain('Compatibilidad');
        expect(content).toContain('Acogida');
    });

    it('should initialize unknown health and compatibility information', () => {
        const data = component.model();

        expect(data.isNeutered).toBe('UNKNOWN');
        expect(data.isVaccinated).toBe('UNKNOWN');
        expect(data.isDewormed).toBe('UNKNOWN');
        expect(data.hasMicrochip).toBe('UNKNOWN');
        expect(data.goodWithCats).toBe('UNKNOWN');
        expect(data.goodWithDogs).toBe('UNKNOWN');
        expect(data.goodWithChildren).toBe('UNKNOWN');
    });

    it('should prevent publication without a photograph', async () => {
        fillValidForm();

        await submitForm();

        expect(component.photoError()).toBe(
            'Añade una fotografía del gato.',
        );

        expect(
            publicationServiceMock.publish,
        ).not.toHaveBeenCalled();
    });

    it('should prevent publication with missing required fields', async () => {
        selectPhoto(createPhoto());

        await submitForm();

        expect(
            publicationServiceMock.publish,
        ).not.toHaveBeenCalled();
    });

    it('should reject a blank cat name', async () => {
        fillValidForm();
        selectPhoto(createPhoto());

        component.model.update((data) => ({
            ...data,
            name: '   ',
        }));

        await submitForm();

        expect(
            publicationServiceMock.publish,
        ).not.toHaveBeenCalled();
    });

    it('should reject a blank story', async () => {
        fillValidForm();
        selectPhoto(createPhoto());

        component.model.update((data) => ({
            ...data,
            story: '   ',
        }));

        await submitForm();

        expect(
            publicationServiceMock.publish,
        ).not.toHaveBeenCalled();
    });

    it('should reject a future birth date', async () => {
        fillValidForm();
        selectPhoto(createPhoto());

        component.model.update((data) => ({
            ...data,
            birthDate: '9999-12-31',
        }));

        await submitForm();

        expect(
            publicationServiceMock.publish,
        ).not.toHaveBeenCalled();
    });

    it('should reject an intake date before the birth date', async () => {
        fillValidForm();
        selectPhoto(createPhoto());

        component.model.update((data) => ({
            ...data,
            intakeDate: '2024-01-01',
        }));

        await submitForm();

        expect(
            publicationServiceMock.publish,
        ).not.toHaveBeenCalled();
    });

    it('should reject an invalid weight', async () => {
        fillValidForm();
        selectPhoto(createPhoto());

        component.model.update((data) => ({
            ...data,
            weight: '-4',
        }));

        await submitForm();

        expect(
            publicationServiceMock.publish,
        ).not.toHaveBeenCalled();
    });

    it('should select and deselect personality traits', () => {
        component.togglePersonality('CALM');
        component.togglePersonality('AFFECTIONATE');

        expect(component.model().personality).toEqual([
            'CALM',
            'AFFECTIONATE',
        ]);

        component.togglePersonality('CALM');

        expect(component.model().personality).toEqual([
            'AFFECTIONATE',
        ]);
    });

    it('should select a valid photograph and display a preview', () => {
        const photo = createPhoto();

        selectPhoto(photo);

        expect(component.selectedPhoto()).toBe(photo);

        expect(component.photoPreview()).toBe(
            'blob:cat-preview',
        );

        expect(createObjectURL).toHaveBeenCalledWith(photo);

        expect(component.photoError()).toBe('');

        expect(
            fixture.nativeElement.querySelector('.photo-preview'),
        ).not.toBeNull();
    });

    it('should reject unsupported image formats', () => {
        const photo = new File(
            ['invalid-file'],
            'document.pdf',
            { type: 'application/pdf' },
        );

        selectPhoto(photo);

        expect(component.selectedPhoto()).toBeNull();

        expect(component.photoError()).toBe(
            'Selecciona una imagen JPG, PNG o WebP.',
        );

        expect(createObjectURL).not.toHaveBeenCalled();
    });

    it('should reject an empty photograph', () => {
        const photo = new File(
            [],
            'empty.jpg',
            { type: 'image/jpeg' },
        );

        selectPhoto(photo);

        expect(component.selectedPhoto()).toBeNull();

        expect(component.photoError()).toBe(
            'La imagen está vacía. Selecciona otra.',
        );
    });

    it('should reject a photograph exceeding 5 MB', () => {
        const photo = new File(
            [new Uint8Array(5 * 1024 * 1024 + 1)],
            'large.jpg',
            { type: 'image/jpeg' },
        );

        selectPhoto(photo);

        expect(component.selectedPhoto()).toBeNull();

        expect(component.photoError()).toBe(
            'La imagen no puede superar los 5 MB.',
        );

        expect(createObjectURL).not.toHaveBeenCalled();
    });

    it('should remove the selected photograph', () => {
        const input = selectPhoto(createPhoto());

        component.removePhoto(input);

        expect(component.selectedPhoto()).toBeNull();
        expect(component.photoPreview()).toBeNull();

        expect(revokeObjectURL).toHaveBeenCalledWith(
            'blob:cat-preview',
        );
    });

    it('should revoke the previous preview when replacing the photograph', () => {
        selectPhoto(createPhoto());

        const newPhoto = new File(
            ['new-image'],
            'new-cat.png',
            { type: 'image/png' },
        );

        selectPhoto(newPhoto);

        expect(revokeObjectURL).toHaveBeenCalledWith(
            'blob:cat-preview',
        );

        expect(component.selectedPhoto()).toBe(newPhoto);
    });

    it('should publish a cat with valid information', async () => {
        fillValidForm();

        const photo = createPhoto();
        selectPhoto(photo);

        component.model.update((data) => ({
            ...data,
            name: '  Luna  ',
            weight: '4,5',
            personality: ['CALM', 'AFFECTIONATE'],
            personalityNotes: '  Muy tranquila  ',
            healthNotes: '  Sin tratamientos actuales  ',
        }));

        await submitForm();

        expect(
            publicationServiceMock.publish,
        ).toHaveBeenCalledExactlyOnceWith(
            {
                name: 'Luna',
                birthDate: '2024-06-15',
                isBirthDateEstimated: false,
                sex: 'FEMALE',
                size: 'MEDIUM',
                weight: 4.5,
                story: 'Luna busca una familia que le dé mucho cariño.',
                personality: ['CALM', 'AFFECTIONATE'],
                personalityNotes: 'Muy tranquila',
                activityLevel: 'MEDIUM',
                isNeutered: 'UNKNOWN',
                isVaccinated: 'UNKNOWN',
                isDewormed: 'UNKNOWN',
                hasMicrochip: 'UNKNOWN',
                hasSpecialNeeds: false,
                healthNotes: 'Sin tratamientos actuales',
                goodWithCats: 'UNKNOWN',
                goodWithDogs: 'UNKNOWN',
                goodWithChildren: 'UNKNOWN',
                intakeDate: '2025-01-10',
            },
            photo,
        );

        expect(component.result()).toEqual(publishedCat);
        expect(component.selectedPhoto()).toBeNull();

        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain(
            '¡Una nueva patita en NOI!',
        );
    });

    it('should omit empty optional fields', async () => {
        fillValidForm();
        selectPhoto(createPhoto());

        await submitForm();

        expect(
            publicationServiceMock.publish,
        ).toHaveBeenCalledTimes(1);

        const data =
            publicationServiceMock.publish.mock.calls[0][0];

        expect(data).not.toHaveProperty('weight');
        expect(data).not.toHaveProperty('personalityNotes');
        expect(data).not.toHaveProperty('healthNotes');
    });

    it('should display an error when the shelter is not authorized', async () => {
        fillValidForm();
        selectPhoto(createPhoto());

        publicationServiceMock.publish.mockRejectedValueOnce(
            new HttpErrorResponse({ status: 403 }),
        );

        await submitForm();

        expect(component.errorMessage()).toBe(
            'Tu cuenta no tiene permisos para publicar gatos.',
        );

        expect(component.result()).toBeNull();
        expect(component.selectedPhoto()).not.toBeNull();
    });

    it('should preserve the form when image upload fails', async () => {
        fillValidForm();

        const photo = createPhoto();
        selectPhoto(photo);

        publicationServiceMock.publish.mockRejectedValueOnce(
            new HttpErrorResponse({ status: 502 }),
        );

        await submitForm();

        expect(component.errorMessage()).toBe(
            'No hemos podido subir la fotografía. Inténtalo de nuevo.',
        );

        expect(component.model().name).toBe('Luna');
        expect(component.selectedPhoto()).toBe(photo);
        expect(component.result()).toBeNull();
    });

    it('should prevent duplicate publication requests', async () => {
        fillValidForm();
        selectPhoto(createPhoto());

        let resolvePublication!: (
            result: CatPublicationResult,
        ) => void;

        publicationServiceMock.publish.mockImplementationOnce(
            () =>
                new Promise<CatPublicationResult>((resolve) => {
                    resolvePublication = resolve;
                }),
        );

        const firstSubmission = submitForm();

        await vi.waitFor(() => {
            expect(
                publicationServiceMock.publish,
            ).toHaveBeenCalledTimes(1);
        });

        await submitForm();

        expect(
            publicationServiceMock.publish,
        ).toHaveBeenCalledTimes(1);

        resolvePublication(publishedCat);

        await firstSubmission;
    });

    it('should release the photograph preview on destruction', () => {
        selectPhoto(createPhoto());

        fixture.destroy();

        expect(revokeObjectURL).toHaveBeenCalledWith(
            'blob:cat-preview',
        );
    });
});