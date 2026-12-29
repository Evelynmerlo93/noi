import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AdminDashboard } from './admin-dashboard';

describe('AdminDashboard', () => {
    let component: AdminDashboard;
    let fixture: ComponentFixture<AdminDashboard>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AdminDashboard],
            providers: [provideRouter([])],
        }).compileComponents();

        fixture = TestBed.createComponent(AdminDashboard);
        component = fixture.componentInstance;

        fixture.detectChanges();
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should display the administrator dashboard heading', () => {
        const heading = fixture.nativeElement.querySelector('h1');

        expect(heading.textContent)
            .toContain('Panel de administración');
    });

    it('should display the shelter verification section', () => {
        expect(fixture.nativeElement.textContent)
            .toContain('Verificación de protectoras');
    });

    it('should provide a link to shelter verification', () => {
        const verificationLink = fixture.nativeElement.querySelector(
            'a[href="/admin/verificaciones"]',
        );

        expect(verificationLink).not.toBeNull();

        expect(verificationLink.textContent)
            .toContain('Revisar solicitudes');
    });
});