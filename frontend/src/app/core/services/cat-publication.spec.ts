import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import {
    HttpTestingController,
    provideHttpClientTesting,
} from '@angular/common/http/testing';

import { environment } from '../../../environments/environment';

import { CatPublicationService } from './cat-publication';

import type {
    CatPublicationData,
    CatPublicationResult,
} from '../models/cat-publication';

describe('CatPublicationService', () => {
    let service: CatPublicationService;
    let httpTesting: HttpTestingController;

    const apiUrl = environment.apiUrl.replace(/\/+$/, '');
    const publicationUrl = `${apiUrl}/cats`;

    const publicationData: CatPublicationData = {
        name: 'Luna',
        birthDate: '2024-06-15',
        isBirthDateEstimated: true,
        sex: 'FEMALE',
        size: 'MEDIUM',
        weight: 4.5,
        story: 'Luna busca una familia.',
        personality: ['CALM', 'AFFECTIONATE'],
        activityLevel: 'MEDIUM',
        hasSpecialNeeds: false,
        intakeDate: '2026-12-01',
    };

    const photo = new File(
        ['mock-image'],
        'luna.png',
        {
            type: 'image/png',
        },
    );

    const publicationResult: CatPublicationResult = {
        id: 'cat-123',
        name: 'Luna',
        shelterId: 'shelter-123',
        photoUrl: 'https://res.cloudinary.com/test/image/upload/luna.png',
        status: 'AVAILABLE',
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
            ],
        });

        service = TestBed.inject(CatPublicationService);
        httpTesting = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTesting.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should publish a cat using multipart form data', async () => {
        const result = service.publish(
            publicationData,
            photo,
        );

        const req = httpTesting.expectOne(publicationUrl);

        expect(req.request.method).toBe('POST');
        expect(req.request.body).toBeInstanceOf(FormData);

        const formData = req.request.body as FormData;

        expect(formData.get('data'))
            .toBe(JSON.stringify(publicationData));

        const uploadedPhoto =
            formData.get('photo') as File;

        expect(uploadedPhoto.name).toBe(photo.name);
        expect(uploadedPhoto.type).toBe(photo.type);
        expect(uploadedPhoto.size).toBe(photo.size);

        expect(Array.from(formData.keys()))
            .toEqual(['data', 'photo']);

        expect(
            req.request.headers.has('Content-Type'),
        ).toBe(false);

        req.flush(publicationResult, {
            status: 201,
            statusText: 'Created',
        });

        await expect(result)
            .resolves.toEqual(publicationResult);
    });

    it.each([
        [400, 'Bad Request'],
        [401, 'Unauthorized'],
        [403, 'Forbidden'],
        [413, 'Payload Too Large'],
        [500, 'Internal Server Error'],
        [502, 'Bad Gateway'],
    ] as const)(
        'should propagate HTTP error %s',
        async (status, statusText) => {
            const result = service.publish(
                publicationData,
                photo,
            );

            const assertion = expect(result)
                .rejects.toMatchObject({ status });

            const req = httpTesting.expectOne(
                publicationUrl,
            );

            req.flush(
                { message: statusText },
                {
                    status,
                    statusText,
                },
            );

            await assertion;
        },
    );
});