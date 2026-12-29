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

    const refreshProfile = vi.fn();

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
            rejectionReason: null,
        },
    };

    beforeEach(async () => {
        profile.set(null);
        refreshProfile.mockReset();

        await TestBed.configureTestingModule({
            imports: [ShelterDashboard],
            providers: [
                provideRouter([]),
                {
                    provide: SessionService,
                    useValue: {
                        profile,
                        refreshProfile,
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

    it('should display the rejection reason for a rejected shelter', () => {
        profile.set({
            ...shelterProfile,
            shelter: {
                ...shelterProfile.shelter!,
                verificationStatus: 'REJECTED',
                rejectionReason: 'Falta documentación acreditativa.',
            },
        });

        fixture.detectChanges();

        const reasonSection = fixture.nativeElement.querySelector(
            '.rejection-reason',
        );

        expect(reasonSection).not.toBeNull();

        expect(reasonSection.textContent)
            .toContain('Falta documentación acreditativa.');

        expect(
            fixture.nativeElement.querySelector('.publish-link'),
        ).toBeNull();
    });

    it('should not display a rejection reason for a pending shelter', () => {
        profile.set(shelterProfile);

        fixture.detectChanges();

        expect(
            fixture.nativeElement.querySelector('.rejection-reason'),
        ).toBeNull();
    });

    it('should not display an empty rejection reason', () => {
        profile.set({
            ...shelterProfile,
            shelter: {
                ...shelterProfile.shelter!,
                verificationStatus: 'REJECTED',
                rejectionReason: null,
            },
        });

        fixture.detectChanges();

        expect(
            fixture.nativeElement.querySelector('.rejection-reason'),
        ).toBeNull();
    });

    it('should refresh the shelter status without signing in again', async () => {
        profile.set(shelterProfile);

        const approvedProfile: UserProfile = {
            ...shelterProfile,
            shelter: {
                ...shelterProfile.shelter!,
                verificationStatus: 'APPROVED',
            },
        };

        refreshProfile.mockImplementation(async () => {
            profile.set(approvedProfile);

            return approvedProfile;
        });

        fixture.detectChanges();

        const refreshButton = fixture.nativeElement.querySelector(
            '.refresh-button',
        ) as HTMLButtonElement;

        refreshButton.click();

        await fixture.whenStable();

        fixture.detectChanges();

        expect(refreshProfile).toHaveBeenCalledTimes(1);

        expect(component.shelter()?.verificationStatus)
            .toBe('APPROVED');

        expect(fixture.nativeElement.textContent)
            .toContain('Protectora aprobada');

        expect(
            fixture.nativeElement.querySelector('.publish-link'),
        ).not.toBeNull();
    });

    it('should display an error when refreshing the profile fails', async () => {
        profile.set(shelterProfile);

        refreshProfile.mockImplementation(async () => {
            profile.set(null);

            throw new Error('Request failed');
        });

        await component.refreshStatus();

        fixture.detectChanges();

        expect(component.errorMessage()).toContain(
            'No hemos podido actualizar el estado',
        );

        expect(component.refreshing()).toBe(false);

        const refreshButton = fixture.nativeElement.querySelector(
            '.refresh-button',
        ) as HTMLButtonElement;

        expect(refreshButton.disabled).toBe(false);
    });

    it('should prevent multiple simultaneous refresh requests', async () => {
        profile.set(shelterProfile);

        refreshProfile.mockResolvedValue(shelterProfile);

        const firstRequest = component.refreshStatus();

        expect(component.refreshing()).toBe(true);

        fixture.detectChanges();

        const refreshButton = fixture.nativeElement.querySelector(
            '.refresh-button',
        ) as HTMLButtonElement;

        expect(refreshButton.disabled).toBe(true);

        const secondRequest = component.refreshStatus();

        await Promise.all([
            firstRequest,
            secondRequest,
        ]);

        expect(refreshProfile).toHaveBeenCalledTimes(1);
        expect(component.refreshing()).toBe(false);
    });
});