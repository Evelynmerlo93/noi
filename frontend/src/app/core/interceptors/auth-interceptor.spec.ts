import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import type { User } from 'firebase/auth';

import { authInterceptor } from './auth-interceptor';
import { AuthService } from '../services/auth';
import { environment } from '../../../environments/environment';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  const currentUser = signal<User | null>(null);
  const getIdToken = vi.fn();

  const apiUrl = `${environment.apiUrl}/auth/me`;
  const externalUrl = 'https://example.com/api';

  beforeEach(() => {
    currentUser.set(null);
    getIdToken.mockReset();
    getIdToken.mockResolvedValue('test-id-token');

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([authInterceptor]),
        ),
        provideHttpClientTesting(),
        {
          provide: AuthService,
          useValue: {
            user: currentUser.asReadonly(),
          },
        },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  function authenticateUser(): void {
    currentUser.set({
      getIdToken,
    } as unknown as User);
  }

  it('should add the ID token to API requests', async () => {
    authenticateUser();

    const response = firstValueFrom(http.get(apiUrl));

    await Promise.resolve();

    const request = httpTesting.expectOne(apiUrl);

    expect(
      request.request.headers.get('Authorization'),
    ).toBe('Bearer test-id-token');

    expect(getIdToken).toHaveBeenCalledOnce();

    request.flush({ status: 'ok' });

    await response;
  });

  it('should allow unauthenticated API requests', async () => {
    const response = firstValueFrom(http.get(apiUrl));

    const request = httpTesting.expectOne(apiUrl);

    expect(
      request.request.headers.has('Authorization'),
    ).toBe(false);

    expect(getIdToken).not.toHaveBeenCalled();

    request.flush({ status: 'ok' });

    await response;
  });

  it('should not send the token to external services', async () => {
    authenticateUser();

    const response = firstValueFrom(http.get(externalUrl));

    const request = httpTesting.expectOne(externalUrl);

    expect(
      request.request.headers.has('Authorization'),
    ).toBe(false);

    expect(getIdToken).not.toHaveBeenCalled();

    request.flush({ status: 'ok' });

    await response;
  });

  it('should preserve an existing authorization header', async () => {
    authenticateUser();

    const headers = new HttpHeaders({
      Authorization: 'Bearer existing-token',
    });

    const response = firstValueFrom(
      http.get(apiUrl, { headers }),
    );

    const request = httpTesting.expectOne(apiUrl);

    expect(
      request.request.headers.get('Authorization'),
    ).toBe('Bearer existing-token');

    expect(getIdToken).not.toHaveBeenCalled();

    request.flush({ status: 'ok' });

    await response;
  });

  it('should not send a request if token retrieval fails', async () => {
    authenticateUser();

    getIdToken.mockRejectedValue(
      new Error('Token retrieval failed'),
    );

    await expect(
      firstValueFrom(http.get(apiUrl)),
    ).rejects.toThrow('Token retrieval failed');

    httpTesting.expectNone(apiUrl);
  });

  it('should not send the token to a similar API URL', async () => {
    authenticateUser();

    const similarUrl = `${environment.apiUrl}.example.com/auth/me`;

    const response = firstValueFrom(http.get(similarUrl));

    const request = httpTesting.expectOne(similarUrl);

    expect(
      request.request.headers.has('Authorization'),
    ).toBe(false);

    expect(getIdToken).not.toHaveBeenCalled();

    request.flush({ status: 'ok' });

    await response;
  });
});