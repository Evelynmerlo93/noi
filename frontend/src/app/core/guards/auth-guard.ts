import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CanActivateFn, Router } from '@angular/router';
import { filter, map, take } from 'rxjs';

import { SessionService } from '../services/session';

export const authGuard: CanActivateFn = () => {
    const sessionService = inject(SessionService);
    const router = inject(Router);

    return toObservable(sessionService.status).pipe(
        filter(
            (status) =>
                status !== 'initializing' &&
                status !== 'loading',
        ),
        take(1),
        map(() =>
            sessionService.canAccessPrivateRoutes()
                ? true
                : router.createUrlTree(['/auth']),
        ),
    );
};