import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
    HttpTestingController,
    provideHttpClientTesting,
} from '@angular/common/http/testing';

import {
    ShelterVerificationService,
    type ShelterVerificationRecord,
} from './shelter-verification';

import { environment } from '../../../environments/environment';

describe('ShelterVerificationService', () => {
    let service: ShelterVerificationService;
    let httpTesting: HttpTestingController;

    const apiUrl = environment.apiUrl.replace(/\/+$/, '');

    const pendingShelter: ShelterVerificationRecord = {
        id: 'shelter-123',
        name: 'Protectora Patitas de Luna',
        nif: 'G12345678',
        registrationNumber: 'REG-001',
        contactEmail: 'contacto@example.com',
        contactPhone: '000000000',
        locality: 'Barcelona',
        website: null,
        publicAddress: null,
        verificationStatus: 'PENDING',
        rejectionReason: null,
        createdAt: '2026-12-29T10:00:00.000Z',
        updatedAt: '2026-12-29T10:00:00.000Z',
        user: {
            firstName: 'Ana',
            lastName: 'Garcia',
            email: 'shelter@example.com',
            locality: 'Barcelona',
        },
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
            ],
        });

        service = TestBed.inject(ShelterVerificationService);
        httpTesting = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTesting.verify();
    });

    it('should create the service', () => {
        expect(service).toBeTruthy();
    });

    it('should retrieve pending shelters', async () => {
        const result = service.getPending();

        const request = httpTesting.expectOne(
            `${apiUrl}/admin/shelters/pending`,
        );

        expect(request.request.method).toBe('GET');

        request.flush([pendingShelter]);

        await expect(result).resolves.toEqual([
            pendingShelter,
        ]);
    });

    it('should return an empty list when no shelters are pending', async () => {
        const result = service.getPending();

        const request = httpTesting.expectOne(
            `${apiUrl}/admin/shelters/pending`,
        );

        request.flush([]);

        await expect(result).resolves.toEqual([]);
    });

    it('should approve a shelter', async () => {
        const decision = {
            verificationStatus: 'APPROVED',
        } as const;

        const approvedShelter = {
            ...pendingShelter,
            verificationStatus: 'APPROVED',
        };

        const result = service.updateVerification(
            pendingShelter.id,
            decision,
        );

        const request = httpTesting.expectOne(
            `${apiUrl}/admin/shelters/${pendingShelter.id}/verification`,
        );

        expect(request.request.method).toBe('PATCH');
        expect(request.request.body).toEqual(decision);

        request.flush(approvedShelter);

        await expect(result).resolves.toEqual(
            approvedShelter,
        );
    });

    it('should reject a shelter with a reason', async () => {
        const decision = {
            verificationStatus: 'REJECTED',
            rejectionReason: 'Registration documents are incomplete',
        } as const;

        const rejectedShelter = {
            ...pendingShelter,
            ...decision,
        };

        const result = service.updateVerification(
            pendingShelter.id,
            decision,
        );

        const request = httpTesting.expectOne(
            `${apiUrl}/admin/shelters/${pendingShelter.id}/verification`,
        );

        expect(request.request.method).toBe('PATCH');
        expect(request.request.body).toEqual(decision);

        request.flush(rejectedShelter);

        await expect(result).resolves.toEqual(
            rejectedShelter,
        );
    });

    it('should propagate a forbidden response', async () => {
        const result = service.getPending();

        const request = httpTesting.expectOne(
            `${apiUrl}/admin/shelters/pending`,
        );

        request.flush(
            { message: 'Insufficient permissions' },
            {
                status: 403,
                statusText: 'Forbidden',
            },
        );

        await expect(result).rejects.toMatchObject({
            status: 403,
        });
    });

    it('should propagate a conflict when the shelter has already been reviewed', async () => {
        const result = service.updateVerification(
            pendingShelter.id,
            {
                verificationStatus: 'APPROVED',
            },
        );

        const request = httpTesting.expectOne(
            `${apiUrl}/admin/shelters/${pendingShelter.id}/verification`,
        );

        request.flush(
            { message: 'Shelter has already been reviewed' },
            {
                status: 409,
                statusText: 'Conflict',
            },
        );

        await expect(result).rejects.toMatchObject({
            status: 409,
        });
    });
});