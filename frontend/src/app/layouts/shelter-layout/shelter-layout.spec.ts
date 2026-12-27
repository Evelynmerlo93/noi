import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterOutlet } from '@angular/router';
import { By } from '@angular/platform-browser';

import { ShelterLayout } from './shelter-layout';
import { LogoutButton } from '../../shared/components/logout-button/logout-button';
import { SessionService } from '../../core/services/session';

describe('ShelterLayout', () => {
    let component: ShelterLayout;
    let fixture: ComponentFixture<ShelterLayout>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ShelterLayout],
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

        fixture = TestBed.createComponent(ShelterLayout);
        component = fixture.componentInstance;

        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should display the shelter header', () => {
        expect(fixture.nativeElement.textContent)
            .toContain('NOI · Protectora');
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