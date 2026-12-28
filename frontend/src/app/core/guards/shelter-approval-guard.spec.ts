import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
    ActivatedRouteSnapshot,
    provideRouter,
    Router,
    RouterStateSnapshot,
    UrlTree,
} from '@angular/router';
import { firstValueFrom, Observable } from 'rxjs';

import { shelterApprovalGuard } from './shelter-approval-guard';
import {
    SessionService,
    type SessionStatus,
} from '../services/session';
import type { UserProfile } from '../services/profile';

describe('shelterApprovalGuard', () => {
    const status = signal<SessionStatus>('anonymous');
    const profile = signal<UserProfile | null>(null);
    const canAccessPrivateRoutes = signal(false);

    let router: Router;

    const shelterProfile: UserProfile = {
        id: 'user-123',
        firstName: 'Ana',
        lastName: 'Garcia',
        email: 'shelter@example.com',
        locality: 'Barcelona',
        role: 'SHELTER',
        createdAt: '2026-12-28T00:00:00.000Z',
        updatedAt: '2026-12-28T00:00:00.000Z',
        shelter: {
            id: 'shelter-123',
            name: 'Protectora NOI',
            nif: 'G12345678',
            verificationStatus: 'APPROVED',
        },
    };

    beforeEach(() => {
        status.set('anonymous');
        profile.set(null);
        canAccessPrivateRoutes.set(false);

        TestBed.configureTestingModule({
            providers: [
                provideRouter([]),
                {
                    provide: SessionService,
                    useValue: {
                        status,
                        profile,
                        canAccessPrivateRoutes,
                    },
                },
            ],
        });

        router = TestBed.inject(Router);
    });

    function authenticate(userProfile: UserProfile): void {
        profile.set(userProfile);
        canAccessPrivateRoutes.set(true);
        status.set('authenticated');
    }

    function executeGuard() {
        return TestBed.runInInjectionContext(() =>
            shelterApprovalGuard(
                {} as ActivatedRouteSnapshot,
                {} as RouterStateSnapshot,
            ),
        ) as Observable<boolean | UrlTree>;
    }

    it('should allow an approved shelter to publish cats', async () => {
        authenticate(shelterProfile);

        const result = await firstValueFrom(executeGuard());

        expect(result).toBe(true);
    });

    it.each(['PENDING', 'REJECTED'] as const)(
        'should redirect a shelter with status %s to its dashboard',
        async (verificationStatus) => {
            authenticate({
                ...shelterProfile,
                shelter: {
                    ...shelterProfile.shelter!,
                    verificationStatus,
                },
            });

            const result = await firstValueFrom(executeGuard());

            expect(result).toEqual(
                router.createUrlTree(['/protectora/dashboard']),
            );
        },
    );

    it('should reject a shelter without registration information', async () => {
        authenticate({
            ...shelterProfile,
            shelter: null,
        });

        const result = await firstValueFrom(executeGuard());

        expect(result).toEqual(
            router.createUrlTree(['/protectora/dashboard']),
        );
    });

    it('should redirect an anonymous user to authentication', async () => {
        const result = await firstValueFrom(executeGuard());

        expect(result).toEqual(
            router.createUrlTree(['/auth']),
        );
    });

    it.each(['ADOPTER', 'ADMIN'] as const)(
        'should reject a user with role %s',
        async (role) => {
            authenticate({
                ...shelterProfile,
                role,
                shelter: null,
            });

            const result = await firstValueFrom(executeGuard());

            expect(result).toEqual(
                router.createUrlTree(['/auth']),
            );
        },
    );

    it('should reject a shelter without private route access', async () => {
        authenticate(shelterProfile);
        canAccessPrivateRoutes.set(false);

        const result = await firstValueFrom(executeGuard());

        expect(result).toEqual(
            router.createUrlTree(['/auth']),
        );
    });

    it('should wait until the session is initialized', async () => {
        status.set('initializing');

        const result = firstValueFrom(executeGuard());

        TestBed.tick();

        authenticate(shelterProfile);

        TestBed.tick();

        expect(await result).toBe(true);
    });
});