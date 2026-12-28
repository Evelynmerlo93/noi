import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
    ActivatedRouteSnapshot,
    provideRouter,
    Router,
    RouterStateSnapshot
} from '@angular/router';
import { firstValueFrom, Observable } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';

import { authGuard } from './auth-guard';
import {
    SessionService,
    type SessionStatus
} from '../services/session';

describe('authGuard', () => {
    const status = signal<SessionStatus>('anonymous');
    const isAuthenticated = signal(false);
    const emailVerified = signal(true);

    const canAccessPrivateRoutes = computed(
        () => isAuthenticated() && emailVerified(),
    );

    let router: Router;

    beforeEach(() => {
        emailVerified.set(true);
        status.set('anonymous');
        isAuthenticated.set(false);

        TestBed.configureTestingModule({
            providers: [
                provideRouter([]),
                {
                    provide: SessionService,
                    useValue: {
                        status,
                        canAccessPrivateRoutes,
                        isAuthenticated
                    }
                }
            ]
        });

        router = TestBed.inject(Router);
    });

    function executeGuard() {
        return TestBed.runInInjectionContext(() =>
            authGuard(
                {} as ActivatedRouteSnapshot,
                {} as RouterStateSnapshot
            )
        ) as Observable<boolean | ReturnType<Router['createUrlTree']>>;
    }

    it('should allow an authenticated user', async () => {
        status.set('authenticated');
        isAuthenticated.set(true);

        const result = await firstValueFrom(executeGuard());

        expect(result).toBe(true);
    });

    it('should redirect an anonymous user to auth', async () => {
        const result = await firstValueFrom(executeGuard());

        expect(result).toEqual(
            router.createUrlTree(['/auth'])
        );
    });

    it('should redirect when the session has an error', async () => {
        status.set('error');

        const result = await firstValueFrom(executeGuard());

        expect(result).toEqual(
            router.createUrlTree(['/auth'])
        );
    });

    it('should deny access without a valid authenticated session', async () => {
        status.set('authenticated');
        isAuthenticated.set(false);

        const result = await firstValueFrom(executeGuard());

        expect(result).toEqual(
            router.createUrlTree(['/auth'])
        );
    });

    it('should wait for session initialization', async () => {
        status.set('initializing');

        let resolved = false;

        const resultPromise = firstValueFrom(executeGuard())
            .then((result) => {
                resolved = true;
                return result;
            });

        TestBed.tick();

        expect(resolved).toBe(false);

        isAuthenticated.set(true);
        status.set('authenticated');

        TestBed.tick();

        expect(await resultPromise).toBe(true);
    });

    it('should wait while the user profile is loading', async () => {
        status.set('loading');

        let resolved = false;

        const resultPromise = firstValueFrom(executeGuard())
            .then((result) => {
                resolved = true;
                return result;
            });

        TestBed.tick();

        expect(resolved).toBe(false);

        status.set('anonymous');

        TestBed.tick();

        expect(await resultPromise).toEqual(
            router.createUrlTree(['/auth'])
        );
    });

    it('should deny access to an authenticated user with unverified email', async () => {
        status.set('authenticated');
        isAuthenticated.set(true);
        emailVerified.set(false);

        const result = await firstValueFrom(executeGuard());

        expect(result).toEqual(
            router.createUrlTree(['/auth']),
        );
    });
});