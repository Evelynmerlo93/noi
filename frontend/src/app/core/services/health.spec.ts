import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { HealthService } from './health';
import { HealthResponse } from '../models/health.model';
import { environment } from '../../../environments/environment';

describe('HealthService', () => {
  let service: HealthService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(HealthService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return the readiness status', () => {
    const response: HealthResponse = {
      status: 'ok',
      database: 'up',
    };

    const next = vi.fn();

    service.getReadiness().subscribe(next);

    const req = httpTesting.expectOne(
      `${environment.apiUrl}/health/ready`,
    );

    expect(req.request.method).toBe('GET');

    req.flush(response);

    expect(next).toHaveBeenCalledWith(response);
  });

  it('should handle a 503 error when the database is unavailable', () => {
    const error = vi.fn();

    service.getReadiness().subscribe({ error });

    const req = httpTesting.expectOne(
      `${environment.apiUrl}/health/ready`,
    );

    req.flush(
      { status: 'error', database: 'down' },
      {
        status: 503,
        statusText: 'Service Unavailable',
      },
    );

    expect(error).toHaveBeenCalledWith(
      expect.objectContaining({ status: 503 }),
    );
  });
});
