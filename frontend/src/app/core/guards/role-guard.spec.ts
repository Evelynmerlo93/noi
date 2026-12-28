import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
    ActivatedRouteSnapshot,
    provideRouter,
    Router,
    RouterStateSnapshot,
    UrlTree
} from '@angular/router';
import { firstValueFrom, Observable } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';

import { roleGuard } from './role-guard';
import {
    SessionService,
    type SessionStatus
} from '../services/session';
import type { UserRole } from '../services/profile';

describe('roleGuard', () => {
    const status = signal<SessionStatus>('anonymous');
    const isAuthenticated = signal(false);
    const emailVerified = signal(true);

    const canAccessPrivateRoutes = computed(
        () => isAuthenticated() && emailVerified(),
    );
    const role = signal<UserRole | null>(null);

    let router: Router;

    beforeEach(() => {
        emailVerified.set(true);
        status.set('anonymous');
        isAuthenticated.set(false);
        role.set(null);

        TestBed.configureTestingModule({
            providers: [
                provideRouter([]),
                {
                    provide: SessionService,
                    useValue: {
                        status,
                        canAccessPrivateRoutes,
                        isAuthenticated,
                        role
                    }
                }
            ]
        });

        router = TestBed.inject(Router);
    });

    function authenticate(userRole: UserRole): void {
        role.set(userRole);
        isAuthenticated.set(true);
        status.set('authenticated');
    }

    function executeGuard(...allowedRoles: UserRole[]) {
        return TestBed.runInInjectionContext(() =>
            roleGuard(...allowedRoles)(
                {} as ActivatedRouteSnapshot,
                {} as RouterStateSnapshot
            )
        ) as Observable<boolean | UrlTree>;
    }

    it('should allow an adopter to access adopter routes', async () => {
        authenticate('ADOPTER');

        const result = await firstValueFrom(
            executeGuard('ADOPTER')
        );

        expect(result).toBe(true);
    });

    it('should allow a shelter to access shelter routes', async () => {
        authenticate('SHELTER');

        const result = await firstValueFrom(
            executeGuard('SHELTER')
        );

        expect(result).toBe(true);
    });

    it('should allow an admin to access admin routes', async () => {
        authenticate('ADMIN');

        const result = await firstValueFrom(
            executeGuard('ADMIN')
        );

        expect(result).toBe(true);
    });

    it('should redirect an adopter without permission', async () => {
        authenticate('ADOPTER');

        const result = await firstValueFrom(
            executeGuard('ADMIN')
        );

        expect(result).toEqual(
            router.createUrlTree(['/adoptar'])
        );
    });

    it('should redirect a shelter without permission', async () => {
        authenticate('SHELTER');

        const result = await firstValueFrom(
            executeGuard('ADOPTER')
        );

        expect(result).toEqual(
            router.createUrlTree(['/protectora/dashboard'])
        );
    });

    it('should redirect an admin without permission', async () => {
        authenticate('ADMIN');

        const result = await firstValueFrom(
            executeGuard('SHELTER')
        );

        expect(result).toEqual(
            router.createUrlTree(['/admin/dashboard'])
        );
    });

    it('should redirect an anonymous user to auth', async () => {
        const result = await firstValueFrom(
            executeGuard('ADOPTER')
        );

        expect(result).toEqual(
            router.createUrlTree(['/auth'])
        );
    });

    it('should redirect when the session has an error', async () => {
        status.set('error');

        const result = await firstValueFrom(
            executeGuard('ADMIN')
        );

        expect(result).toEqual(
            router.createUrlTree(['/auth'])
        );
    });

    it('should allow access when one of multiple roles matches', async () => {
        authenticate('SHELTER');

        const result = await firstValueFrom(
            executeGuard('SHELTER', 'ADMIN')
        );

        expect(result).toBe(true);
    });

    it('should deny access when the user has no role', async () => {
        status.set('authenticated');
        isAuthenticated.set(true);
        role.set(null);

        const result = await firstValueFrom(
            executeGuard('ADOPTER')
        );

        expect(result).toEqual(
            router.createUrlTree(['/auth'])
        );
    });

    it('should wait for session initialization', async () => {
        status.set('initializing');

        let resolved = false;

        const resultPromise = firstValueFrom(
            executeGuard('ADOPTER')
        ).then((result) => {
            resolved = true;
            return result;
        });

        TestBed.tick();

        expect(resolved).toBe(false);

        authenticate('ADOPTER');

        TestBed.tick();

        expect(await resultPromise).toBe(true);
    });

    it('should wait while the user profile is loading', async () => {
        status.set('loading');

        let resolved = false;

        const resultPromise = firstValueFrom(
            executeGuard('ADMIN')
        ).then((result) => {
            resolved = true;
            return result;
        });

        TestBed.tick();

        expect(resolved).toBe(false);

        authenticate('ADOPTER');

        TestBed.tick();

        expect(await resultPromise).toEqual(
            router.createUrlTree(['/adoptar'])
        );
    });

    it.each(['ADOPTER', 'SHELTER', 'ADMIN'] as const)(
        'should deny private access to an unverified %s user',
        async (userRole) => {
            authenticate(userRole);
            emailVerified.set(false);

            const result = await firstValueFrom(
                executeGuard(userRole),
            );

            expect(result).toEqual(
                router.createUrlTree(['/auth']),
            );
        },
    );
});