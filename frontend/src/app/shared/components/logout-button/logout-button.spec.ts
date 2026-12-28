import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { LogoutButton } from './logout-button';
import { SessionService } from '../../../core/services/session';

describe('LogoutButton', () => {
    let component: LogoutButton;
    let fixture: ComponentFixture<LogoutButton>;

    const logoutMock = vi.fn();
    const navigateMock = vi.fn();

    beforeEach(async () => {
        logoutMock.mockReset();
        navigateMock.mockReset();

        logoutMock.mockResolvedValue(undefined);
        navigateMock.mockResolvedValue(true);

        await TestBed.configureTestingModule({
            imports: [LogoutButton],
            providers: [
                {
                    provide: SessionService,
                    useValue: {
                        logout: logoutMock,
                    },
                },
                {
                    provide: Router,
                    useValue: {
                        navigate: navigateMock,
                    },
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(LogoutButton);
        component = fixture.componentInstance;

        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should display the logout button', () => {
        const button = fixture.nativeElement.querySelector('button');

        expect(button.textContent).toContain('Cerrar sesión');
        expect(button.disabled).toBe(false);
    });

    it('should close the session successfully', async () => {
        await component.logout();

        expect(logoutMock).toHaveBeenCalledTimes(1);
        expect(component.errorMessage()).toBe('');
        expect(component.isLoggingOut()).toBe(false);
    });

    it('should redirect to auth after logout', async () => {
        await component.logout();

        expect(navigateMock).toHaveBeenCalledWith(
            ['/auth'],
            { replaceUrl: true }
        );
    });

    it('should trigger logout when clicking the button', async () => {
        const button = fixture.nativeElement.querySelector('button');

        button.click();

        await fixture.whenStable();

        expect(logoutMock).toHaveBeenCalledTimes(1);
        expect(navigateMock).toHaveBeenCalledTimes(1);
    });

    it('should prevent multiple logout requests', async () => {
        let resolveLogout!: () => void;

        logoutMock.mockReturnValue(
            new Promise<void>((resolve) => {
                resolveLogout = resolve;
            })
        );

        const firstLogout = component.logout();

        await component.logout();

        expect(logoutMock).toHaveBeenCalledTimes(1);

        resolveLogout();
        await firstLogout;
    });

    it('should disable the button while logging out', async () => {
        let resolveLogout!: () => void;

        logoutMock.mockReturnValue(
            new Promise<void>((resolve) => {
                resolveLogout = resolve;
            })
        );

        const pendingLogout = component.logout();

        fixture.detectChanges();

        const button = fixture.nativeElement.querySelector('button');

        expect(component.isLoggingOut()).toBe(true);
        expect(button.disabled).toBe(true);
        expect(button.textContent).toContain('Cerrando sesión...');

        resolveLogout();
        await pendingLogout;

        fixture.detectChanges();

        expect(button.disabled).toBe(false);
    });

    it('should handle logout errors', async () => {
        logoutMock.mockRejectedValue(new Error('Logout failed'));

        await component.logout();

        expect(component.errorMessage()).toBe(
            'No se ha podido cerrar sesión. Inténtalo nuevamente.'
        );

        expect(component.isLoggingOut()).toBe(false);
        expect(navigateMock).not.toHaveBeenCalled();
    });

    it('should display logout errors in the template', async () => {
        logoutMock.mockRejectedValue(new Error('Logout failed'));

        await component.logout();

        fixture.detectChanges();

        const alert = fixture.nativeElement.querySelector('[role="alert"]');

        expect(alert.textContent).toContain(
            'No se ha podido cerrar sesión.'
        );
    });

    it('should handle unsuccessful navigation', async () => {
        navigateMock.mockResolvedValue(false);

        await component.logout();

        expect(component.errorMessage()).toBe(
            'La sesión se ha cerrado, pero no se ha podido cambiar de página.'
        );

        expect(component.isLoggingOut()).toBe(false);
    });

    it('should handle navigation errors', async () => {
        navigateMock.mockRejectedValue(new Error('Navigation failed'));

        await component.logout();

        expect(component.errorMessage()).toBe(
            'La sesión se ha cerrado, pero no se ha podido cambiar de página.'
        );

        expect(component.isLoggingOut()).toBe(false);
    });

    it('should clear previous errors when retrying logout', async () => {
        logoutMock.mockRejectedValueOnce(new Error('Logout failed'));

        await component.logout();

        expect(component.errorMessage()).not.toBe('');

        await component.logout();

        expect(component.errorMessage()).toBe('');
        expect(logoutMock).toHaveBeenCalledTimes(2);
        expect(navigateMock).toHaveBeenCalledTimes(1);
    });
});