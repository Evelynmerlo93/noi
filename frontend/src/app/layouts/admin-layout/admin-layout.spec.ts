import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterOutlet } from '@angular/router';
import { By } from '@angular/platform-browser';

import { AdminLayout } from './admin-layout';
import { LogoutButton } from '../../shared/components/logout-button/logout-button';
import { SessionService } from '../../core/services/session';

describe('AdminLayout', () => {
    let component: AdminLayout;
    let fixture: ComponentFixture<AdminLayout>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AdminLayout],
            providers: [
                provideRouter([]),
                {
                    provide: SessionService,
                    useValue: {
                        logout: vi.fn(),
                    },
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(AdminLayout);
        component = fixture.componentInstance;

        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should display the admin header', () => {
        expect(fixture.nativeElement.textContent)
            .toContain('NOI · Administración');
    });

    it('should render the shared logout component', () => {
        const logoutButton = fixture.debugElement.query(
            By.directive(LogoutButton)
        );

        expect(logoutButton).toBeTruthy();
    });

    it('should display the logout button', () => {
        const button = fixture.nativeElement.querySelector('button');

        expect(button.textContent).toContain('Cerrar sesión');
    });

    it('should render the router outlet', () => {
        const outlet = fixture.debugElement.query(
            By.directive(RouterOutlet)
        );

        expect(outlet).toBeTruthy();
    });
});