import {
    ChangeDetectionStrategy,
    Component,
    inject,
    OnInit,
    signal,
} from '@angular/core';

import { CatCatalogueService } from '../../../../core/services/cat-catalogue';

import type {
    CatalogueCat,
} from '../../../../core/models/cat-catalogue';

import type {
    CatSex,
    CatSize,
    Personality,
} from '../../../../core/models/cat-publication';

@Component({
    selector: 'app-cat-list',
    imports: [],
    templateUrl: './cat-list.html',
    styleUrl: './cat-list.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatList implements OnInit {
    private readonly catCatalogueService = inject(
        CatCatalogueService,
    );

    readonly cats = signal<CatalogueCat[]>([]);
    readonly loading = signal(false);
    readonly errorMessage = signal('');

    readonly sexLabels: Record<CatSex, string> = {
        MALE: 'Macho',
        FEMALE: 'Hembra',
        UNKNOWN: 'Sexo desconocido',
    };

    readonly sizeLabels: Record<CatSize, string> = {
        SMALL: 'Pequeño',
        MEDIUM: 'Mediano',
        LARGE: 'Grande',
    };

    readonly personalityLabels: Record<Personality, string> = {
        AFFECTIONATE: 'Cariñoso',
        CALM: 'Tranquilo',
        PLAYFUL: 'Juguetón',
        INDEPENDENT: 'Independiente',
        SHY: 'Tímido',
        SOCIABLE: 'Sociable',
        CURIOUS: 'Curioso',
        ACTIVE: 'Activo',
    };

    ngOnInit(): void {
        void this.loadCats();
    }

    async loadCats(): Promise<void> {
        if (this.loading()) {
            return;
        }

        this.loading.set(true);
        this.errorMessage.set('');

        try {
            const cats =
                await this.catCatalogueService.getAvailableCats();

            this.cats.set(cats);
        } catch {
            this.errorMessage.set(
                'No hemos podido cargar los michis. Inténtalo de nuevo.',
            );
        } finally {
            this.loading.set(false);
        }
    }

    getAge(birthDate: string): string {
        const birth = new Date(birthDate);
        const today = new Date();

        if (
            Number.isNaN(birth.getTime()) ||
            birth > today
        ) {
            return 'Edad desconocida';
        }

        let months =
            (today.getUTCFullYear() - birth.getUTCFullYear()) * 12 +
            today.getUTCMonth() -
            birth.getUTCMonth();

        if (today.getUTCDate() < birth.getUTCDate()) {
            months--;
        }

        if (months < 1) {
            return 'Menos de un mes';
        }

        if (months < 12) {
            return months === 1
                ? '1 mes'
                : `${months} meses`;
        }

        const years = Math.floor(months / 12);

        return years === 1
            ? '1 año'
            : `${years} años`;
    }
}