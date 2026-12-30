import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    OnInit,
    signal,
} from '@angular/core';

import { RouterLink } from '@angular/router';

import { CatCatalogueService } from '../../../../core/services/cat-catalogue';

import { FavoriteButton } from '../../../../shared/components/favorite-button/favorite-button';

import type {
    CatalogueCat,
} from '../../../../core/models/cat-catalogue';

import type {
    ActivityLevel,
    CatSex,
    CatSize,
    Personality,
} from '../../../../core/models/cat-publication';

@Component({
    selector: 'app-cat-list',
    imports: [
        RouterLink,
        FavoriteButton,
    ],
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

    // Filters

    readonly searchText = signal('');
    readonly sexFilter = signal('');
    readonly sizeFilter = signal('');
    readonly ageFilter = signal('');
    readonly personalityFilter = signal('');
    readonly activityFilter = signal('');

    // Labels and options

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

    readonly activityLabels: Record<ActivityLevel, string> = {
        LOW: 'Bajo',
        MEDIUM: 'Medio',
        HIGH: 'Alto',
    };

    readonly sexOptions: CatSex[] = [
        'MALE',
        'FEMALE',
        'UNKNOWN',
    ];

    readonly sizeOptions: CatSize[] = [
        'SMALL',
        'MEDIUM',
        'LARGE',
    ];

    readonly personalityOptions =
        Object.keys(this.personalityLabels) as Personality[];

    readonly activityOptions: ActivityLevel[] = [
        'LOW',
        'MEDIUM',
        'HIGH',
    ];

    readonly ageOptions = [
        { value: 'KITTEN', label: 'Menos de 1 año' },
        { value: 'ADULT', label: 'De 1 a 6 años' },
        { value: 'SENIOR', label: '7 años o más' },
    ];

    // Derived state

    readonly hasActiveFilters = computed(() =>
        Boolean(
            this.searchText().trim() ||
            this.sexFilter() ||
            this.sizeFilter() ||
            this.ageFilter() ||
            this.personalityFilter() ||
            this.activityFilter()
        ),
    );

    readonly filteredCats = computed(() => {
        const search = this.normalizeText(this.searchText());
        const sex = this.sexFilter();
        const size = this.sizeFilter();
        const age = this.ageFilter();
        const personality = this.personalityFilter();
        const activity = this.activityFilter();

        return this.cats().filter(cat => {
            const matchesSearch =
                !search ||
                this.normalizeText(cat.name).includes(search) ||
                this.normalizeText(cat.shelter.locality).includes(search);

            const matchesSex =
                !sex || cat.sex === sex;

            const matchesSize =
                !size || cat.size === size;

            const matchesAge =
                !age || this.matchesAgeFilter(cat.birthDate, age);

            const matchesPersonality =
                !personality ||
                cat.personality.some(trait => trait === personality);

            const matchesActivity =
                !activity || cat.activityLevel === activity;

            return (
                matchesSearch &&
                matchesSex &&
                matchesSize &&
                matchesAge &&
                matchesPersonality &&
                matchesActivity
            );
        });
    });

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

    clearFilters(): void {
        this.searchText.set('');
        this.sexFilter.set('');
        this.sizeFilter.set('');
        this.ageFilter.set('');
        this.personalityFilter.set('');
        this.activityFilter.set('');
    }

    getAge(birthDate: string): string {
        const months = this.getAgeInMonths(birthDate);

        if (months === null) {
            return 'Edad desconocida';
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

    private getAgeInMonths(birthDate: string): number | null {
        const birth = new Date(birthDate);
        const today = new Date();

        if (
            Number.isNaN(birth.getTime()) ||
            birth > today
        ) {
            return null;
        }

        let months =
            (today.getUTCFullYear() - birth.getUTCFullYear()) * 12 +
            today.getUTCMonth() -
            birth.getUTCMonth();

        if (today.getUTCDate() < birth.getUTCDate()) {
            months--;
        }

        return months;
    }

    private matchesAgeFilter(
        birthDate: string,
        filter: string,
    ): boolean {
        const months = this.getAgeInMonths(birthDate);

        if (months === null) {
            return false;
        }

        switch (filter) {
            case 'KITTEN':
                return months < 12;

            case 'ADULT':
                return months >= 12 && months < 84;

            case 'SENIOR':
                return months >= 84;

            default:
                return false;
        }
    }

    private normalizeText(value: string): string {
        return value
            .trim()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}