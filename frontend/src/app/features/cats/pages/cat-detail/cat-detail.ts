import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
} from '@angular/core';

import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

import {
    catchError,
    defer,
    distinctUntilChanged,
    map,
    Observable,
    of,
    startWith,
    Subject,
    switchMap,
} from 'rxjs';

import { CatCatalogueService } from '../../../../core/services/cat-catalogue';

import { FavoriteButton } from '../../../../shared/components/favorite-button/favorite-button';

import type {
    CatDetailData,
} from '../../../../core/models/cat-detail';

import type {
    ActivityLevel,
    CatSex,
    CatSize,
    CatStatus,
    HealthStatus,
    Personality,
} from '../../../../core/models/cat-publication';

import {
    formatCatAge,
    formatWaitingTime,
    getAgeCategory,
    isPriorityCat,
} from '../../../../core/utils/cat-presentation';

type DetailState =
    | { kind: 'loading' }
    | { kind: 'ready'; cat: CatDetailData }
    | { kind: 'not-found' }
    | { kind: 'error' };

@Component({
    selector: 'app-cat-detail',
    imports: [
        RouterLink,
        DatePipe,
        FavoriteButton,
    ],
    templateUrl: './cat-detail.html',
    styleUrl: './cat-detail.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatDetail {
    private readonly route = inject(ActivatedRoute);

    private readonly catalogueService = inject(
        CatCatalogueService,
    );

    private readonly retryRequest = new Subject<void>();

    readonly state = toSignal(
        this.route.paramMap.pipe(
            map(params => params.get('id')),
            distinctUntilChanged(),
            switchMap(id =>
                this.retryRequest.pipe(
                    startWith(undefined),
                    switchMap(() => this.loadCat(id)),
                ),
            ),
        ),
        {
            initialValue: {
                kind: 'loading',
            } as DetailState,
        },
    );

    readonly cat = computed(() => {
        const state = this.state();

        return state.kind === 'ready'
            ? state.cat
            : null;
    });

    readonly priority = computed(() => {
        const cat = this.cat();

        return cat !== null &&
            cat.status === 'AVAILABLE' &&
            isPriorityCat(cat);
    });

    readonly formatAge = formatCatAge;
    readonly ageCategory = getAgeCategory;
    readonly waitingTime = formatWaitingTime;

    readonly sexLabels: Record<CatSex, string> = {
        MALE: 'Macho',
        FEMALE: 'Hembra',
        UNKNOWN: 'Desconocido',
    };

    readonly sizeLabels: Record<CatSize, string> = {
        SMALL: 'Pequeño',
        MEDIUM: 'Mediano',
        LARGE: 'Grande',
    };

    readonly statusLabels: Record<CatStatus, string> = {
        AVAILABLE: 'Disponible para adoptar',
        IN_PROCESS: 'En proceso de adopción',
        ADOPTED: 'Adoptado',
    };

    readonly activityLabels: Record<ActivityLevel, string> = {
        LOW: 'Bajo',
        MEDIUM: 'Medio',
        HIGH: 'Alto',
    };

    readonly healthLabels: Record<HealthStatus, string> = {
        YES: 'Sí',
        NO: 'No',
        UNKNOWN: 'No se sabe',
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

    retry(): void {
        this.retryRequest.next();
    }

    private loadCat(id: string | null): Observable<DetailState> {
        if (!id) {
            return of({ kind: 'not-found' });
        }

        return defer(
            () => this.catalogueService.getCatById(id),
        ).pipe(
            map(cat => ({
                kind: 'ready',
                cat,
            }) as DetailState),

            catchError((error: unknown) => {
                if (
                    error instanceof HttpErrorResponse &&
                    error.status === 404
                ) {
                    return of<DetailState>({
                        kind: 'not-found',
                    });
                }

                return of<DetailState>({
                    kind: 'error',
                });
            }),

            startWith({
                kind: 'loading',
            } as DetailState),
        );
    }
}