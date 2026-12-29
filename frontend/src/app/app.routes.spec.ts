import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { User } from 'firebase/auth';

import { routes } from './app.routes';
import { HealthService } from './core/services/health';
import { AuthService } from './core/services/auth';
import { RegistrationService } from './core/services/registration';
import { ShelterVerificationService } from './core/services/shelter-verification';
import { CatCatalogueService } from './core/services/cat-catalogue';

import {
    SessionService,
    type SessionStatus,
} from './core/services/session';

import type {
    UserRole,
    UserProfile,
    ShelterVerificationStatus,
} from './core/services/profile';

describe('Application routing', () => {
    const status = signal<SessionStatus>('anonymous');
    const isAuthenticated = signal(false);
    const emailVerified = signal(true);
    const role = signal<UserRole | null>(null);

    const verificationStatus =
        signal<ShelterVerificationStatus>('APPROVED');

    const canAccessPrivateRoutes = computed(
        () => isAuthenticated() && emailVerified(),
    );

    const profile = computed<UserProfile | null>(() => {
        const userRole = role();

        if (!userRole) {
            return null;
        }

        return {
            id: 'user-123',
            firstName: 'Test',
            lastName: 'User',
            email: 'user@example.com',
            locality: 'Barcelona',
            role: userRole,
            createdAt: '2026-12-28T00:00:00.000Z',
            updatedAt: '2026-12-28T00:00:00.000Z',
            shelter: userRole === 'SHELTER'
                ? {
                    id: 'shelter-123',
                    name: 'Protectora NOI',
                    nif: 'G12345678',
                    verificationStatus: verificationStatus(),
                    rejectionReason: null,
                }
                : null,
        };
    });

    beforeEach(() => {
        emailVerified.set(true);
        status.set('anonymous');
        isAuthenticated.set(false);
        role.set(null);
        verificationStatus.set('APPROVED');

        TestBed.configureTestingModule({
            providers: [
                provideRouter(routes),
                {
                    provide: CatCatalogueService,
                    useValue: {
                        getAvailableCats: vi.fn().mockResolvedValue([]),
                    },
                },
                {
                    provide: HealthService,
                    useValue: {
                        getReadiness: vi.fn(),
                    },
                },
                {
                    provide: AuthService,
                    useValue: {
                        user: signal<User | null>(null),
                        isInitializing: signal(false),
                    },
                },
                {
                    provide: RegistrationService,
                    useValue: {
                        registerAdopter: vi.fn(),
                    },
                },
                {
                    provide: ShelterVerificationService,
                    useValue: {
                        getPending: vi.fn().mockResolvedValue([]),
                        updateVerification: vi.fn(),
                    },
                },
                {
                    provide: SessionService,
                    useValue: {
                        status,
                        canAccessPrivateRoutes,
                        isAuthenticated,
                        role,
                        profile,
                        refreshProfile: vi.fn(),
                    },
                },
            ],
        });
    });

    function authenticate(userRole: UserRole): void {
        role.set(userRole);
        isAuthenticated.set(true);
        status.set('authenticated');
    }

    it.each([
        ['/', 'API connection test'],
        ['/adoptar', 'Encuentra a tu compañero ideal'],
        ['/adoptar/1', 'cat-detail works!'],
        ['/auth', 'Crea tu cuenta'],
    ])('should navigate to %s', async (url, content) => {
        const harness = await RouterTestingHarness.create();

        await harness.navigateByUrl(url);

        expect(harness.routeNativeElement?.textContent)
            .toContain(content);
    });

    it.each([
        ['/favoritos', 'favorites works!'],
        ['/match', 'match works!'],
        ['/mi-cuenta', 'Mi cuenta'],
    ])('should navigate to %s as an adopter', async (url, content) => {
        authenticate('ADOPTER');

        const harness = await RouterTestingHarness.create();

        await harness.navigateByUrl(url);

        expect(harness.routeNativeElement?.textContent)
            .toContain(content);
    });

    it.each([
        ['/protectora/dashboard', 'Panel de mi protectora'],
        ['/protectora/mis-gatos', 'shelter-cats works!'],
        ['/protectora/publicar-gato', 'Publicar un gato'],
        ['/protectora/solicitudes', 'shelter-requests works!'],
        ['/protectora/mi-protectora', 'shelter-profile works!'],
    ])('should navigate to %s as an approved shelter', async (url, content) => {
        authenticate('SHELTER');

        const harness = await RouterTestingHarness.create();

        await harness.navigateByUrl(url);

        expect(harness.routeNativeElement?.textContent)
            .toContain(content);
    });

    it.each([
        ['/admin/dashboard', 'Panel de administración'],
        ['/admin/verificaciones', 'Verificación de protectoras'],
        ['/admin/protectoras', 'shelter-management works!'],
    ])('should navigate to %s as an admin', async (url, content) => {
        authenticate('ADMIN');

        const harness = await RouterTestingHarness.create();

        await harness.navigateByUrl(url);

        expect(harness.routeNativeElement?.textContent)
            .toContain(content);
    });

    it('should redirect /protectora to its dashboard', async () => {
        authenticate('SHELTER');

        const harness = await RouterTestingHarness.create();
        const router = TestBed.inject(Router);

        await harness.navigateByUrl('/protectora');

        expect(router.url).toBe('/protectora/dashboard');
    });

    it('should redirect /admin to its dashboard', async () => {
        authenticate('ADMIN');

        const harness = await RouterTestingHarness.create();
        const router = TestBed.inject(Router);

        await harness.navigateByUrl('/admin');

        expect(router.url).toBe('/admin/dashboard');
    });

    it.each([
        '/favoritos',
        '/match',
        '/mi-cuenta',
        '/protectora/dashboard',
        '/protectora/mis-gatos',
        '/protectora/publicar-gato',
        '/protectora/solicitudes',
        '/protectora/mi-protectora',
        '/admin/dashboard',
        '/admin/verificaciones',
        '/admin/protectoras',
    ])('should redirect anonymous users from %s to auth', async (url) => {
        const harness = await RouterTestingHarness.create();
        const router = TestBed.inject(Router);

        await harness.navigateByUrl(url);

        expect(router.url).toBe('/auth');
    });

    it.each([
        '/protectora/dashboard',
        '/admin/dashboard',
    ])('should deny adopter access to %s', async (url) => {
        authenticate('ADOPTER');

        const harness = await RouterTestingHarness.create();
        const router = TestBed.inject(Router);

        await harness.navigateByUrl(url);

        expect(router.url).toBe('/adoptar');
    });

    it.each([
        '/favoritos',
        '/admin/dashboard',
    ])('should deny shelter access to %s', async (url) => {
        authenticate('SHELTER');

        const harness = await RouterTestingHarness.create();
        const router = TestBed.inject(Router);

        await harness.navigateByUrl(url);

        expect(router.url).toBe('/protectora/dashboard');
    });

    it.each([
        '/favoritos',
        '/protectora/dashboard',
    ])('should deny admin access to %s', async (url) => {
        authenticate('ADMIN');

        const harness = await RouterTestingHarness.create();
        const router = TestBed.inject(Router);

        await harness.navigateByUrl(url);

        expect(router.url).toBe('/admin/dashboard');
    });

    it('should deny private access when the session has an error', async () => {
        status.set('error');

        const harness = await RouterTestingHarness.create();
        const router = TestBed.inject(Router);

        await harness.navigateByUrl('/favoritos');

        expect(router.url).toBe('/auth');
    });

    it('should display the not found page for an unknown URL', async () => {
        const harness = await RouterTestingHarness.create();

        await harness.navigateByUrl('/pagina-inexistente');

        expect(harness.routeNativeElement?.textContent)
            .toContain('not-found works!');
    });

    it.each([
        ['ADOPTER', '/favoritos'],
        ['SHELTER', '/protectora/dashboard'],
        ['ADMIN', '/admin/dashboard'],
    ] as const)(
        'should block an unverified %s user from %s',
        async (userRole, url) => {
            authenticate(userRole);
            emailVerified.set(false);

            const harness = await RouterTestingHarness.create();
            const router = TestBed.inject(Router);

            await harness.navigateByUrl(url);

            expect(router.url).toBe('/auth');
        },
    );

    it('should allow an unverified user to browse the public catalogue', async () => {
        authenticate('ADOPTER');
        emailVerified.set(false);

        const harness = await RouterTestingHarness.create();
        const router = TestBed.inject(Router);

        await harness.navigateByUrl('/adoptar');

        expect(router.url).toBe('/adoptar');

        expect(harness.routeNativeElement?.textContent)
            .toContain('Encuentra a tu compañero ideal');
    });

    it.each(['PENDING', 'REJECTED'] as const)(
        'should redirect a shelter with status %s from publication to its dashboard',
        async (shelterStatus) => {
            authenticate('SHELTER');
            verificationStatus.set(shelterStatus);

            const harness = await RouterTestingHarness.create();
            const router = TestBed.inject(Router);

            await harness.navigateByUrl('/protectora/publicar-gato');

            expect(router.url).toBe('/protectora/dashboard');

            expect(harness.routeNativeElement?.textContent)
                .toContain('Panel de mi protectora');

            expect(
                harness.routeNativeElement?.querySelector('.publish-link'),
            ).toBeNull();
        },
    );
});