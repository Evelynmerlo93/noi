import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { User } from 'firebase/auth';

import { routes } from './app.routes';
import { HealthService } from './core/services/health';
import { AuthService } from './core/services/auth';
import { RegistrationService } from './core/services/registration';
import {
    SessionService,
    type SessionStatus
} from './core/services/session';
import type { UserRole } from './core/services/profile';

describe('Application routing', () => {
    const status = signal<SessionStatus>('anonymous');
    const isAuthenticated = signal(false);
    const emailVerified = signal(true);

    const canAccessPrivateRoutes = computed(
        () => isAuthenticated() && emailVerified(),
    );
    const role = signal<UserRole | null>(null);

    beforeEach(() => {
        emailVerified.set(true);
        status.set('anonymous');
        isAuthenticated.set(false);
        role.set(null);

        TestBed.configureTestingModule({
            providers: [
                provideRouter(routes),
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
                    provide: SessionService,
                    useValue: {
                        status,
                        canAccessPrivateRoutes,
                        isAuthenticated,
                        role,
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

    // Public routes
    it.each([
        ['/', 'API connection test'],
        ['/adoptar', 'cat-list works!'],
        ['/adoptar/1', 'cat-detail works!'],
        ['/auth', 'Crea tu cuenta'],
    ])('should navigate to %s', async (url, content) => {
        const harness = await RouterTestingHarness.create();

        await harness.navigateByUrl(url);

        expect(harness.routeNativeElement?.textContent)
            .toContain(content);
    });

    // Adopter routes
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

    // Shelter routes
    it.each([
        ['/protectora/dashboard', 'shelter-dashboard works!'],
        ['/protectora/mis-gatos', 'shelter-cats works!'],
        ['/protectora/publicar-gato', 'publish-cat works!'],
        ['/protectora/solicitudes', 'shelter-requests works!'],
        ['/protectora/mi-protectora', 'shelter-profile works!'],
    ])('should navigate to %s as a shelter', async (url, content) => {
        authenticate('SHELTER');

        const harness = await RouterTestingHarness.create();

        await harness.navigateByUrl(url);

        expect(harness.routeNativeElement?.textContent)
            .toContain(content);
    });

    // Admin routes
    it.each([
        ['/admin/dashboard', 'admin-dashboard works!'],
        ['/admin/verificaciones', 'shelter-verifications works!'],
        ['/admin/protectoras', 'shelter-management works!'],
    ])('should navigate to %s as an admin', async (url, content) => {
        authenticate('ADMIN');

        const harness = await RouterTestingHarness.create();

        await harness.navigateByUrl(url);

        expect(harness.routeNativeElement?.textContent)
            .toContain(content);
    });

    // Default dashboard redirects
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

    // Anonymous access protection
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

    // Role-based access protection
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

    // Session error protection
    it('should deny private access when the session has an error', async () => {
        status.set('error');

        const harness = await RouterTestingHarness.create();
        const router = TestBed.inject(Router);

        await harness.navigateByUrl('/favoritos');

        expect(router.url).toBe('/auth');
    });

    // Not found route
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
            .toContain('cat-list works!');
    });
});