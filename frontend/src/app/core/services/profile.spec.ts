import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
    HttpTestingController,
    provideHttpClientTesting,
} from '@angular/common/http/testing';
import type { User } from 'firebase/auth';

import { ProfileService, type UserProfile } from './profile';
import { environment } from '../../../environments/environment';

describe('ProfileService', () => {
    let service: ProfileService;
    let httpTesting: HttpTestingController;

    const apiUrl = environment.apiUrl.replace(/\/+$/, '');
    const profileUrl = `${apiUrl}/auth/profile`;

    const getIdToken = vi.fn();

    const mockUser = {
        uid: 'firebase-user-123',
        getIdToken,
    } as unknown as User;

    const profile: UserProfile = {
        id: 'database-user-123',
        firstName: 'Test',
        lastName: 'Adopter',
        email: 'adopter@example.com',
        locality: 'Barcelona',
        role: 'ADOPTER',
        createdAt: '2026-12-27T10:00:00.000Z',
        updatedAt: '2026-12-27T10:00:00.000Z',
    };

    beforeEach(() => {
        getIdToken.mockReset();
        getIdToken.mockResolvedValue('test-id-token');

        TestBed.configureTestingModule({
            providers: [
                ProfileService,
                provideHttpClient(),
                provideHttpClientTesting(),
            ],
        });

        service = TestBed.inject(ProfileService);
        httpTesting = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTesting.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should retrieve the authenticated user profile', async () => {
        const response = service.getProfile(mockUser);

        await Promise.resolve();

        const request = httpTesting.expectOne(profileUrl);

        expect(request.request.method).toBe('GET');

        expect(
            request.request.headers.get('Authorization'),
        ).toBe('Bearer test-id-token');

        expect(getIdToken).toHaveBeenCalledOnce();

        request.flush(profile);

        await expect(response).resolves.toEqual(profile);
    });

    it.each(['ADOPTER', 'SHELTER', 'ADMIN'] as const)(
        'should return a profile with the %s role',
        async (role) => {
            const response = service.getProfile(mockUser);

            await Promise.resolve();

            const request = httpTesting.expectOne(profileUrl);

            request.flush({
                ...profile,
                role,
            });

            await expect(response).resolves.toEqual({
                ...profile,
                role,
            });
        },
    );

    it('should propagate unauthorized errors', async () => {
        const response = service.getProfile(mockUser);

        const assertion = expect(response).rejects.toMatchObject({
            status: 401,
        });

        await Promise.resolve();

        const request = httpTesting.expectOne(profileUrl);

        request.flush(
            { message: 'Unauthorized' },
            {
                status: 401,
                statusText: 'Unauthorized',
            },
        );

        await assertion;
    });

    it('should propagate profile not found errors', async () => {
        const response = service.getProfile(mockUser);

        const assertion = expect(response).rejects.toMatchObject({
            status: 404,
        });

        await Promise.resolve();

        const request = httpTesting.expectOne(profileUrl);

        request.flush(
            { message: 'User profile not found' },
            {
                status: 404,
                statusText: 'Not Found',
            },
        );

        await assertion;
    });

    it('should not request a profile if token retrieval fails', async () => {
        const error = new Error('Token retrieval failed');

        getIdToken.mockRejectedValue(error);

        await expect(
            service.getProfile(mockUser),
        ).rejects.toBe(error);

        httpTesting.expectNone(profileUrl);
    });
});