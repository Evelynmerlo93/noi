import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CanActivateFn, Router } from '@angular/router';
import { filter, map, take } from 'rxjs';

import { SessionService } from '../services/session';
import type { UserRole } from '../services/profile';

export const roleGuard = (
    ...allowedRoles: UserRole[]
): CanActivateFn => {
    return () => {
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
                if (!sessionService.canAccessPrivateRoutes()) {
                    return router.createUrlTree(['/auth']);
                }

                const role = sessionService.role();

                if (role && allowedRoles.includes(role)) {
                    return true;
                }

                switch (role) {
                    case 'ADOPTER':
                        return router.createUrlTree(['/adoptar']);

                    case 'SHELTER':
                        return router.createUrlTree([
                            '/protectora/dashboard',
                        ]);

                    case 'ADMIN':
                        return router.createUrlTree([
                            '/admin/dashboard',
                        ]);

                    default:
                        return router.createUrlTree(['/auth']);
                }
            }),
        );
    };
};