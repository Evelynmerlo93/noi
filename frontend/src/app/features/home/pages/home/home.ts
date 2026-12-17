import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { HealthService } from '../../../../core/services/health';

type HealthState = 'idle' | 'loading' | 'success' | 'error';

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './home.scss',
})
export class Home {
  private readonly healthService = inject(HealthService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly healthState = signal<HealthState>('idle');

  protected checkConnection(): void {
    if (this.healthState() === 'loading') {
      return;
    }

    this.healthState.set('loading');

    this.healthService
      .getReadiness()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.healthState.set('success');
        },
        error: () => {
          this.healthState.set('error');
        },
      });
  }
}
