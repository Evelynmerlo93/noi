import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    OnInit,
    signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

import {
    ShelterVerificationService,
    type ShelterVerificationRecord,
    type ShelterVerificationDecision,
} from '../../../../core/services/shelter-verification';

@Component({
    selector: 'app-shelter-verifications',
    templateUrl: './shelter-verifications.html',
    styleUrl: './shelter-verifications.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShelterVerifications implements OnInit {
    private readonly verificationService = inject(
        ShelterVerificationService,
    );

    readonly shelters = signal<ShelterVerificationRecord[]>([]);
    readonly selectedShelterId = signal<string | null>(null);

    readonly loading = signal(false);
    readonly saving = signal(false);

    readonly rejectionReason = signal('');
    readonly reasonError = signal('');
    readonly errorMessage = signal('');
    readonly successMessage = signal('');

    readonly selectedShelter = computed(() =>
        this.shelters().find(
            (shelter) => shelter.id === this.selectedShelterId(),
        ) ?? null,
    );

    readonly pendingCount = computed(
        () => this.shelters().length,
    );

    readonly isBusy = computed(
        () => this.loading() || this.saving(),
    );

    ngOnInit(): void {
        void this.loadPending();
    }

    async loadPending(): Promise<void> {
        if (this.isBusy()) {
            return;
        }

        this.loading.set(true);
        this.errorMessage.set('');
        this.successMessage.set('');

        try {
            const shelters =
                await this.verificationService.getPending();

            this.shelters.set(shelters);

            if (!this.selectedShelter()) {
                this.clearSelection();
            }
        } catch {
            this.errorMessage.set(
                'No hemos podido cargar las solicitudes. Inténtalo nuevamente.',
            );
        } finally {
            this.loading.set(false);
        }
    }

    selectShelter(shelterId: string): void {
        if (
            this.isBusy() ||
            this.selectedShelterId() === shelterId
        ) {
            return;
        }

        this.selectedShelterId.set(shelterId);
        this.rejectionReason.set('');
        this.reasonError.set('');
        this.errorMessage.set('');
        this.successMessage.set('');
    }

    updateReason(reason: string): void {
        this.rejectionReason.set(reason);
        this.reasonError.set('');
    }

    async approve(): Promise<void> {
        await this.resolveVerification({
            verificationStatus: 'APPROVED',
        });
    }

    async reject(event: Event): Promise<void> {
        event.preventDefault();

        if (this.isBusy() || !this.selectedShelter()) {
            return;
        }

        const reason = this.rejectionReason().trim();

        if (!reason || reason.length > 500) {
            this.reasonError.set(
                'Cuéntanos en un máximo de 500 caracteres por qué no podemos aprobar esta protectora.',
            );

            return;
        }

        await this.resolveVerification({
            verificationStatus: 'REJECTED',
            rejectionReason: reason,
        });
    }

    private async resolveVerification(
        decision: ShelterVerificationDecision,
    ): Promise<void> {
        const shelter = this.selectedShelter();

        if (!shelter || this.isBusy()) {
            return;
        }

        this.saving.set(true);
        this.errorMessage.set('');
        this.successMessage.set('');
        this.reasonError.set('');

        try {
            await this.verificationService.updateVerification(
                shelter.id,
                decision,
            );

            this.shelters.update((currentShelters) =>
                currentShelters.filter(
                    (currentShelter) =>
                        currentShelter.id !== shelter.id,
                ),
            );

            this.clearSelection();

            this.successMessage.set(
                decision.verificationStatus === 'APPROVED'
                    ? `¡${shelter.name} ya puede sumar patitas a NOI!`
                    : `Hemos registrado el rechazo de ${shelter.name}.`,
            );
        } catch (error) {
            if (
                error instanceof HttpErrorResponse &&
                error.status === 409
            ) {
                this.errorMessage.set(
                    'Esta solicitud ya ha sido revisada. Actualiza la lista antes de continuar.',
                );
            } else {
                this.errorMessage.set(
                    'No hemos podido guardar tu decisión. Inténtalo nuevamente.',
                );
            }
        } finally {
            this.saving.set(false);
        }
    }

    private clearSelection(): void {
        this.selectedShelterId.set(null);
        this.rejectionReason.set('');
        this.reasonError.set('');
    }
}