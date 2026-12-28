import { signal } from '@angular/core';
import {
    ComponentFixture,
    TestBed,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ShelterDashboard } from './shelter-dashboard';
import { SessionService } from '../../../../core/services/session';
import type { UserProfile } from '../../../../core/services/profile';

describe('ShelterDashboard', () => {
    let component: ShelterDashboard;
    let fixture: ComponentFixture<ShelterDashboard>;

    const profile = signal<UserProfile | null>(null);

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
            verificationStatus: 'PENDING',
        },
    };

    beforeEach(async () => {
        profile.set(null);

        await TestBed.configureTestingModule({
            imports: [ShelterDashboard],
            providers: [
                provideRouter([]),
                {
                    provide: SessionService,
                    useValue: {
                        profile,
                    },
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(ShelterDashboard);
        component = fixture.componentInstance;

        fixture.detectChanges();

        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should display the shelter name', () => {
        profile.set(shelterProfile);

        fixture.detectChanges();

        expect(fixture.nativeElement.textContent)
            .toContain('Protectora NOI');
    });

    it.each([
        ['PENDING', 'Pendiente de aprobación'],
        ['REJECTED', 'Protectora no aprobada'],
    ] as const)(
        'should display status %s without a publication link',
        (verificationStatus, message) => {
            profile.set({
                ...shelterProfile,
                shelter: {
                    ...shelterProfile.shelter!,
                    verificationStatus,
                },
            });

            fixture.detectChanges();

            expect(fixture.nativeElement.textContent)
                .toContain(message);

            expect(
                fixture.nativeElement.querySelector('.publish-link'),
            ).toBeNull();
        },
    );

    it('should display the publication link for an approved shelter', () => {
        profile.set({
            ...shelterProfile,
            shelter: {
                ...shelterProfile.shelter!,
                verificationStatus: 'APPROVED',
            },
        });

        fixture.detectChanges();

        expect(fixture.nativeElement.textContent)
            .toContain('Protectora aprobada');

        const link = fixture.nativeElement.querySelector(
            '.publish-link',
        ) as HTMLAnchorElement;

        expect(link.getAttribute('href'))
            .toBe('/protectora/publicar-gato');
    });

    it('should display a message when shelter information is missing', () => {
        expect(fixture.nativeElement.textContent)
            .toContain('No hemos podido recuperar tus datos');

        expect(
            fixture.nativeElement.querySelector('.publish-link'),
        ).toBeNull();
    });
});