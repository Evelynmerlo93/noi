import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { User } from 'firebase/auth';

import { routes } from './app.routes';
import { HealthService } from './core/services/health';
import { AuthService } from './core/services/auth';
import { RegistrationService } from './core/services/registration';

describe('Application routing', () => {
    beforeEach(() => {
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
            ],
        });
    });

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
        ['/mi-cuenta', 'profile works!'],
    ])('should navigate to %s', async (url, content) => {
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
    ])('should navigate to %s', async (url, content) => {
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
    ])('should navigate to %s', async (url, content) => {
        const harness = await RouterTestingHarness.create();

        await harness.navigateByUrl(url);

        expect(harness.routeNativeElement?.textContent)
            .toContain(content);
    });

    // Redirects
    it.each([
        ['/protectora', '/protectora/dashboard'],
        ['/admin', '/admin/dashboard'],
    ])('should redirect %s to %s', async (url, destination) => {
        const harness = await RouterTestingHarness.create();
        const router = TestBed.inject(Router);

        await harness.navigateByUrl(url);

        expect(router.url).toBe(destination);
    });

    // Not found route
    it('should display the not found page for an unknown URL', async () => {
        const harness = await RouterTestingHarness.create();

        await harness.navigateByUrl('/pagina-inexistente');

        expect(harness.routeNativeElement?.textContent)
            .toContain('not-found works!');
    });
});