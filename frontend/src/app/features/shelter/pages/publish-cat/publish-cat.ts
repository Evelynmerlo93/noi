import {
    ChangeDetectionStrategy,
    Component,
    inject,
    OnDestroy,
    signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
    form,
    FormField,
    maxLength,
    required,
    submit,
    validate,
} from '@angular/forms/signals';

import { CatPublicationService } from '../../../../core/services/cat-publication';

import type {
    CatPublicationData,
    CatPublicationResult,
    CatSex,
    CatSize,
    ActivityLevel,
    Personality,
    HealthStatus,
    Compatibility,
} from '../../../../core/models/cat-publication';

interface CatFormData {
    name: string;
    birthDate: string;
    isBirthDateEstimated: boolean;
    sex: CatSex;
    size: CatSize | '';
    weight: string;
    story: string;
    personality: Personality[];
    personalityNotes: string;
    activityLevel: ActivityLevel | '';
    isNeutered: HealthStatus;
    isVaccinated: HealthStatus;
    isDewormed: HealthStatus;
    hasMicrochip: HealthStatus;
    hasSpecialNeeds: boolean;
    healthNotes: string;
    goodWithCats: Compatibility;
    goodWithDogs: Compatibility;
    goodWithChildren: Compatibility;
    intakeDate: string;
}

@Component({
    selector: 'app-publish-cat',
    imports: [FormField],
    templateUrl: './publish-cat.html',
    styleUrl: './publish-cat.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublishCat implements OnDestroy {
    private readonly catPublicationService = inject(
        CatPublicationService,
    );

    private readonly maxImageSize = 5 * 1024 * 1024;

    private readonly allowedImageTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
    ];

    readonly selectedPhoto = signal<File | null>(null);
    readonly photoPreview = signal<string | null>(null);
    readonly photoError = signal('');
    readonly errorMessage = signal('');
    readonly result = signal<CatPublicationResult | null>(null);

    readonly today = new Date().toISOString().slice(0, 10);

    readonly sexOptions = [
        { value: 'MALE', label: 'Macho' },
        { value: 'FEMALE', label: 'Hembra' },
        { value: 'UNKNOWN', label: 'Desconocido' },
    ] as const;

    readonly sizeOptions = [
        { value: 'SMALL', label: 'Pequeño' },
        { value: 'MEDIUM', label: 'Mediano' },
        { value: 'LARGE', label: 'Grande' },
    ] as const;

    readonly activityOptions = [
        { value: 'LOW', label: 'Bajo' },
        { value: 'MEDIUM', label: 'Moderado' },
        { value: 'HIGH', label: 'Alto' },
    ] as const;

    readonly personalityOptions = [
        { value: 'AFFECTIONATE', label: 'Cariñoso' },
        { value: 'CALM', label: 'Tranquilo' },
        { value: 'PLAYFUL', label: 'Juguetón' },
        { value: 'INDEPENDENT', label: 'Independiente' },
        { value: 'SHY', label: 'Tímido' },
        { value: 'SOCIABLE', label: 'Sociable' },
        { value: 'CURIOUS', label: 'Curioso' },
        { value: 'ACTIVE', label: 'Activo' },
    ] as const;

    readonly answerOptions = [
        { value: 'YES', label: 'Sí' },
        { value: 'NO', label: 'No' },
        { value: 'UNKNOWN', label: 'No se sabe' },
    ] as const;

    readonly healthFields = [
        { key: 'isNeutered', label: 'Esterilizado' },
        { key: 'isVaccinated', label: 'Vacunado' },
        { key: 'isDewormed', label: 'Desparasitado' },
        { key: 'hasMicrochip', label: 'Tiene microchip' },
    ] as const;

    readonly compatibilityFields = [
        { key: 'goodWithCats', label: 'Otros gatos' },
        { key: 'goodWithDogs', label: 'Perros' },
        { key: 'goodWithChildren', label: 'Niños' },
    ] as const;

    readonly model = signal<CatFormData>({
        name: '',
        birthDate: '',
        isBirthDateEstimated: false,
        sex: 'UNKNOWN',
        size: '',
        weight: '',
        story: '',
        personality: [],
        personalityNotes: '',
        activityLevel: '',
        isNeutered: 'UNKNOWN',
        isVaccinated: 'UNKNOWN',
        isDewormed: 'UNKNOWN',
        hasMicrochip: 'UNKNOWN',
        hasSpecialNeeds: false,
        healthNotes: '',
        goodWithCats: 'UNKNOWN',
        goodWithDogs: 'UNKNOWN',
        goodWithChildren: 'UNKNOWN',
        intakeDate: '',
    });

    readonly publicationForm = form(this.model, (path) => {
        required(path.name, {
            message: '¿Cómo se llama el michi?',
        });

        maxLength(path.name, 80, {
            message: 'El nombre no puede superar los 80 caracteres.',
        });

        validate(path.name, ({ value }) =>
            value() && !value().trim()
                ? {
                    kind: 'blank',
                    message: 'Escribe un nombre válido.',
                }
                : null,
        );

        required(path.birthDate, {
            message: 'Indica su fecha de nacimiento.',
        });

        validate(path.birthDate, ({ value }) =>
            this.validateDate(value()),
        );

        required(path.size, {
            message: 'Selecciona su tamaño.',
        });

        validate(path.weight, ({ value }) => {
            const weight = value().trim().replace(',', '.');

            if (!weight) {
                return null;
            }

            return /^\d+(?:\.\d+)?$/.test(weight) &&
                Number.isFinite(Number(weight)) &&
                Number(weight) >= 0.01
                ? null
                : {
                    kind: 'invalidWeight',
                    message: 'Introduce un peso válido en kilogramos.',
                };
        });

        required(path.story, {
            message: 'Cuéntanos un poco sobre su historia.',
        });

        maxLength(path.story, 2000, {
            message: 'La historia no puede superar los 2000 caracteres.',
        });

        validate(path.story, ({ value }) =>
            value() && !value().trim()
                ? {
                    kind: 'blank',
                    message: 'Escribe una descripción válida.',
                }
                : null,
        );

        maxLength(path.personalityNotes, 1000, {
            message: 'Las observaciones no pueden superar los 1000 caracteres.',
        });

        required(path.activityLevel, {
            message: 'Selecciona su nivel de actividad.',
        });

        maxLength(path.healthNotes, 1000, {
            message: 'Las observaciones no pueden superar los 1000 caracteres.',
        });

        required(path.intakeDate, {
            message: 'Indica cuándo llegó a la protectora.',
        });

        validate(path.intakeDate, ({ value, valueOf }) => {
            const intakeDate = value();
            const birthDate = valueOf(path.birthDate);

            const dateError = this.validateDate(intakeDate);

            if (dateError) {
                return dateError;
            }

            if (
                intakeDate &&
                birthDate &&
                intakeDate < birthDate
            ) {
                return {
                    kind: 'invalidIntakeDate',
                    message: 'La fecha de ingreso no puede ser anterior a su nacimiento.',
                };
            }

            return null;
        });
    });

    togglePersonality(personality: Personality): void {
        if (this.publicationForm().submitting()) {
            return;
        }

        this.model.update((data) => ({
            ...data,
            personality: data.personality.includes(personality)
                ? data.personality.filter(
                    (item) => item !== personality,
                )
                : [...data.personality, personality],
        }));
    }

    onPhotoChange(event: Event): void {
        if (this.publicationForm().submitting()) {
            return;
        }

        const input = event.target as HTMLInputElement;
        const photo = input.files?.[0];

        this.clearPhoto();
        this.photoError.set('');

        if (!photo) {
            return;
        }

        if (!this.allowedImageTypes.includes(photo.type)) {
            this.photoError.set(
                'Selecciona una imagen JPG, PNG o WebP.',
            );

            input.value = '';
            return;
        }

        if (photo.size === 0) {
            this.photoError.set(
                'La imagen está vacía. Selecciona otra.',
            );

            input.value = '';
            return;
        }

        if (photo.size > this.maxImageSize) {
            this.photoError.set(
                'La imagen no puede superar los 5 MB.',
            );

            input.value = '';
            return;
        }

        this.selectedPhoto.set(photo);
        this.photoPreview.set(URL.createObjectURL(photo));
    }

    removePhoto(input: HTMLInputElement): void {
        if (this.publicationForm().submitting()) {
            return;
        }

        this.clearPhoto();
        this.photoError.set('');
        input.value = '';
    }

    async onSubmit(event: Event): Promise<void> {
        event.preventDefault();

        if (
            this.publicationForm().submitting() ||
            this.result()
        ) {
            return;
        }

        this.errorMessage.set('');
        this.publicationForm().markAsTouched();

        const photo = this.selectedPhoto();

        if (!photo) {
            if (!this.photoError()) {
                this.photoError.set(
                    'Añade una fotografía del gato.',
                );
            }

            return;
        }

        this.photoError.set('');

        await submit(this.publicationForm, {
            action: async () => {
                const data = this.model();

                if (!data.size || !data.activityLevel) {
                    return;
                }

                const weight = data.weight
                    .trim()
                    .replace(',', '.');

                const publication: CatPublicationData = {
                    name: data.name.trim(),
                    birthDate: data.birthDate,
                    isBirthDateEstimated: data.isBirthDateEstimated,
                    sex: data.sex,
                    size: data.size,
                    story: data.story.trim(),
                    personality: [...data.personality],
                    activityLevel: data.activityLevel,
                    isNeutered: data.isNeutered,
                    isVaccinated: data.isVaccinated,
                    isDewormed: data.isDewormed,
                    hasMicrochip: data.hasMicrochip,
                    hasSpecialNeeds: data.hasSpecialNeeds,
                    goodWithCats: data.goodWithCats,
                    goodWithDogs: data.goodWithDogs,
                    goodWithChildren: data.goodWithChildren,
                    intakeDate: data.intakeDate,

                    ...(weight
                        ? { weight: Number(weight) }
                        : {}),

                    ...(data.personalityNotes.trim()
                        ? {
                            personalityNotes:
                                data.personalityNotes.trim(),
                        }
                        : {}),

                    ...(data.healthNotes.trim()
                        ? {
                            healthNotes: data.healthNotes.trim(),
                        }
                        : {}),
                };

                try {
                    const result =
                        await this.catPublicationService.publish(
                            publication,
                            photo,
                        );

                    this.result.set(result);
                    this.clearPhoto();
                } catch (error) {
                    this.errorMessage.set(
                        this.getErrorMessage(error),
                    );
                }
            },
        });
    }

    ngOnDestroy(): void {
        this.clearPhoto();
    }

    private clearPhoto(): void {
        const preview = this.photoPreview();

        if (preview) {
            URL.revokeObjectURL(preview);
        }

        this.photoPreview.set(null);
        this.selectedPhoto.set(null);
    }

    private validateDate(value: string) {
        if (!value) {
            return null;
        }

        const date = new Date(`${value}T00:00:00.000Z`);

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== value
        ) {
            return {
                kind: 'invalidDate',
                message: 'Introduce una fecha válida.',
            };
        }

        if (value > this.today) {
            return {
                kind: 'futureDate',
                message: 'La fecha no puede ser posterior a hoy.',
            };
        }

        return null;
    }

    private getErrorMessage(error: unknown): string {
        if (error instanceof HttpErrorResponse) {
            switch (error.status) {
                case 0:
                    return 'Revisa tu conexión a Internet e inténtalo de nuevo.';

                case 400:
                    return 'Algunos datos o la fotografía no son válidos. Revísalos.';

                case 401:
                    return 'Tu sesión ha caducado. Vuelve a iniciar sesión.';

                case 403:
                    return 'Tu cuenta no tiene permisos para publicar gatos.';

                case 413:
                    return 'La fotografía supera el tamaño permitido.';

                case 502:
                    return 'No hemos podido subir la fotografía. Inténtalo de nuevo.';
            }
        }

        return 'No hemos podido publicar al michi. Inténtalo de nuevo en unos instantes.';
    }
}