import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';

import { ShelterVerifications } from './shelter-verifications';

import {
    ShelterVerificationService,
    type ShelterVerificationRecord,
} from '../../../../core/services/shelter-verification';

describe('ShelterVerifications', () => {
    let component: ShelterVerifications;
    let fixture: ComponentFixture<ShelterVerifications>;

    const verificationServiceMock = {
        getPending: vi.fn(),
        updateVerification: vi.fn(),
    };

    const firstShelter: ShelterVerificationRecord = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Protectora Patitas de Luna',
        nif: 'G12345678',
        registrationNumber: 'REG-001',
        contactEmail: 'contacto@example.com',
        contactPhone: '600000001',
        locality: 'Barcelona',
        website: null,
        publicAddress: null,
        verificationStatus: 'PENDING',
        rejectionReason: null,
        createdAt: '2026-12-29T10:00:00.000Z',
        updatedAt: '2026-12-29T10:00:00.000Z',
        user: {
            firstName: 'Laura',
            lastName: 'Martín',
            email: 'laura@example.com',
            locality: 'Barcelona',
        },
    };

    const secondShelter: ShelterVerificationRecord = {
        ...firstShelter,
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Protectora Huellas Felices',
        nif: 'G87654321',
        registrationNumber: 'REG-002',
        contactEmail: 'huellas@example.com',
    };

    async function renderComponent(): Promise<void> {
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
    }

    function createSubmitEvent(): Event {
        return new Event('submit', {
            cancelable: true,
        });
    }

    beforeEach(async () => {
        vi.resetAllMocks();

        verificationServiceMock.getPending.mockResolvedValue([
            firstShelter,
            secondShelter,
        ]);

        await TestBed.configureTestingModule({
            imports: [ShelterVerifications],
            providers: [
                {
                    provide: ShelterVerificationService,
                    useValue: verificationServiceMock,
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(ShelterVerifications);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should retrieve pending shelters on initialization', async () => {
        await renderComponent();

        expect(verificationServiceMock.getPending)
            .toHaveBeenCalledTimes(1);

        expect(component.shelters()).toEqual([
            firstShelter,
            secondShelter,
        ]);

        expect(component.pendingCount()).toBe(2);
        expect(component.loading()).toBe(false);
    });

    it('should display pending shelters', async () => {
        await renderComponent();

        expect(fixture.nativeElement.textContent)
            .toContain(firstShelter.name);

        expect(fixture.nativeElement.textContent)
            .toContain(secondShelter.name);
    });

    it('should display an empty state when no shelters are pending', async () => {
        verificationServiceMock.getPending.mockResolvedValue([]);

        await renderComponent();

        expect(component.shelters()).toEqual([]);
        expect(component.pendingCount()).toBe(0);

        expect(fixture.nativeElement.textContent)
            .toContain('¡Todo al día!');
    });

    it('should display an error when loading shelters fails', async () => {
        verificationServiceMock.getPending.mockRejectedValue(
            new Error('Request failed'),
        );

        await renderComponent();

        expect(component.errorMessage()).toContain(
            'No hemos podido cargar las solicitudes',
        );

        expect(component.loading()).toBe(false);
    });

    it('should select a shelter', async () => {
        await renderComponent();

        component.selectShelter(firstShelter.id);

        expect(component.selectedShelterId())
            .toBe(firstShelter.id);

        expect(component.selectedShelter())
            .toEqual(firstShelter);
    });

    it('should display the selected shelter information', async () => {
        await renderComponent();

        component.selectShelter(firstShelter.id);
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent)
            .toContain(firstShelter.registrationNumber);

        expect(fixture.nativeElement.textContent)
            .toContain(firstShelter.contactEmail);
    });

    it('should clear the rejection reason when selecting another shelter', async () => {
        await renderComponent();

        component.selectShelter(firstShelter.id);
        component.updateReason('Missing documentation');

        component.selectShelter(secondShelter.id);

        expect(component.rejectionReason()).toBe('');
        expect(component.reasonError()).toBe('');

        expect(component.selectedShelter())
            .toEqual(secondShelter);
    });

    it('should approve the selected shelter', async () => {
        await renderComponent();

        component.selectShelter(firstShelter.id);

        verificationServiceMock.updateVerification.mockResolvedValue({
            ...firstShelter,
            verificationStatus: 'APPROVED',
        });

        await component.approve();

        expect(verificationServiceMock.updateVerification)
            .toHaveBeenCalledWith(
                firstShelter.id,
                {
                    verificationStatus: 'APPROVED',
                },
            );

        expect(component.shelters()).toEqual([secondShelter]);
        expect(component.pendingCount()).toBe(1);
        expect(component.selectedShelter()).toBeNull();
        expect(component.successMessage()).toContain(firstShelter.name);
        expect(component.saving()).toBe(false);
    });

    it('should prevent approval when no shelter is selected', async () => {
        await renderComponent();

        await component.approve();

        expect(verificationServiceMock.updateVerification)
            .not.toHaveBeenCalled();
    });

    it.each([
        '',
        '   ',
        'a'.repeat(501),
    ])('should reject an invalid rejection reason', async (reason) => {
        await renderComponent();

        component.selectShelter(firstShelter.id);
        component.updateReason(reason);

        await component.reject(createSubmitEvent());

        expect(component.reasonError()).not.toBe('');

        expect(verificationServiceMock.updateVerification)
            .not.toHaveBeenCalled();
    });

    it('should clear the validation error when updating the reason', async () => {
        await renderComponent();

        component.selectShelter(firstShelter.id);

        await component.reject(createSubmitEvent());

        expect(component.reasonError()).not.toBe('');

        component.updateReason('Missing documentation');

        expect(component.reasonError()).toBe('');
    });

    it('should reject a shelter with a valid reason', async () => {
        await renderComponent();

        component.selectShelter(firstShelter.id);
        component.updateReason('Missing documentation');

        verificationServiceMock.updateVerification.mockResolvedValue({
            ...firstShelter,
            verificationStatus: 'REJECTED',
            rejectionReason: 'Missing documentation',
        });

        await component.reject(createSubmitEvent());

        expect(verificationServiceMock.updateVerification)
            .toHaveBeenCalledWith(
                firstShelter.id,
                {
                    verificationStatus: 'REJECTED',
                    rejectionReason: 'Missing documentation',
                },
            );

        expect(component.shelters()).toEqual([secondShelter]);
        expect(component.selectedShelter()).toBeNull();
        expect(component.rejectionReason()).toBe('');
        expect(component.successMessage()).toContain(firstShelter.name);
        expect(component.saving()).toBe(false);
    });

    it('should trim the rejection reason before submitting', async () => {
        await renderComponent();

        component.selectShelter(firstShelter.id);
        component.updateReason('  Missing documentation  ');

        verificationServiceMock.updateVerification.mockResolvedValue({
            ...firstShelter,
            verificationStatus: 'REJECTED',
            rejectionReason: 'Missing documentation',
        });

        await component.reject(createSubmitEvent());

        expect(verificationServiceMock.updateVerification)
            .toHaveBeenCalledWith(
                firstShelter.id,
                {
                    verificationStatus: 'REJECTED',
                    rejectionReason: 'Missing documentation',
                },
            );
    });

    it('should display a conflict error when a shelter has already been reviewed', async () => {
        await renderComponent();

        component.selectShelter(firstShelter.id);

        verificationServiceMock.updateVerification.mockRejectedValue(
            new HttpErrorResponse({
                status: 409,
                statusText: 'Conflict',
            }),
        );

        await component.approve();

        expect(component.errorMessage()).toContain(
            'Esta solicitud ya ha sido revisada',
        );

        expect(component.shelters()).toHaveLength(2);
        expect(component.selectedShelter()).toEqual(firstShelter);
        expect(component.saving()).toBe(false);
    });

    it('should preserve the selected shelter when verification fails', async () => {
        await renderComponent();

        component.selectShelter(firstShelter.id);

        verificationServiceMock.updateVerification.mockRejectedValue(
            new Error('Request failed'),
        );

        await component.approve();

        expect(component.errorMessage()).toContain(
            'No hemos podido guardar tu decisión',
        );

        expect(component.selectedShelter()).toEqual(firstShelter);
        expect(component.shelters()).toHaveLength(2);
        expect(component.saving()).toBe(false);
    });

    it('should prevent duplicate verification requests', async () => {
        await renderComponent();

        component.selectShelter(firstShelter.id);

        verificationServiceMock.updateVerification.mockResolvedValue({
            ...firstShelter,
            verificationStatus: 'APPROVED',
        });

        const firstRequest = component.approve();
        const secondRequest = component.approve();

        await Promise.all([
            firstRequest,
            secondRequest,
        ]);

        expect(verificationServiceMock.updateVerification)
            .toHaveBeenCalledTimes(1);
    });

    it('should refresh the list of pending shelters', async () => {
        await renderComponent();

        verificationServiceMock.getPending.mockResolvedValue([
            secondShelter,
        ]);

        await component.loadPending();

        expect(verificationServiceMock.getPending)
            .toHaveBeenCalledTimes(2);

        expect(component.shelters()).toEqual([secondShelter]);
        expect(component.pendingCount()).toBe(1);
    });

    it('should clear the selection when a shelter is no longer pending', async () => {
        await renderComponent();

        component.selectShelter(firstShelter.id);

        verificationServiceMock.getPending.mockResolvedValue([
            secondShelter,
        ]);

        await component.loadPending();

        expect(component.selectedShelterId()).toBeNull();
        expect(component.selectedShelter()).toBeNull();
    });
});