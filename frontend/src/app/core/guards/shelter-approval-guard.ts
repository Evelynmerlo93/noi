import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CanActivateFn, Router } from '@angular/router';
import { filter, map, take } from 'rxjs';

import { SessionService } from '../services/session';

export const shelterApprovalGuard: CanActivateFn = () => {
    const sessionService = inject(SessionService);
    const router = inject(Router);

    return toObservable(sessionService.status).pipe(
        filter(
            (status) =>
                status !== 'initializing' &&
                status !== 'loading',
        ),
        take(1),
        map(() => {
            const profile = sessionService.profile();

            if (
                !sessionService.canAccessPrivateRoutes() ||
                profile?.role !== 'SHELTER'
            ) {
                return router.createUrlTree(['/auth']);
            }

            return profile.shelter?.verificationStatus === 'APPROVED'
                ? true
                : router.createUrlTree(['/protectora/dashboard']);
        }),
    );
};