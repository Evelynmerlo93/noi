import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';

import { Profile } from './profile';
import { LogoutButton } from '../../../../shared/components/logout-button/logout-button';
import { SessionService } from '../../../../core/services/session';

describe('Profile', () => {
    let component: Profile;
    let fixture: ComponentFixture<Profile>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Profile],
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

        fixture = TestBed.createComponent(Profile);
        component = fixture.componentInstance;

        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should display the account heading', () => {
        expect(fixture.nativeElement.textContent)
            .toContain('Mi cuenta');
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
});