import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Subject } from 'rxjs';
import type { User } from 'firebase/auth';

import { Home } from './home';
import { HealthService } from '../../../../core/services/health';
import { AuthService } from '../../../../core/services/auth';
import { HealthResponse } from '../../../../core/models/health.model';

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;
  let response$: Subject<HealthResponse>;

  const healthServiceMock = {
    getReadiness: vi.fn(),
  };

  const authServiceMock = {
    user: signal<User | null>(null),
    isInitializing: signal(true),
  };

  const successResponse: HealthResponse = {
    status: 'ok',
    database: 'up',
  };

  function getButton(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('button');
  }

  function getStatus(): string {
    return fixture.nativeElement
      .querySelector('[role="status"]')
      .textContent.trim();
  }

  function getAuthStatus(): string {
    return fixture.nativeElement
      .querySelectorAll('[role="status"]')[1]
      .textContent.trim();
  }

  beforeEach(async () => {
    vi.resetAllMocks();

    authServiceMock.user.set(null);
    authServiceMock.isInitializing.set(true);

    response$ = new Subject<HealthResponse>();

    healthServiceMock.getReadiness.mockReturnValue(
      response$.asObservable(),
    );

    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        {
          provide: HealthService,
          useValue: healthServiceMock,
        },
        {
          provide: AuthService,
          useValue: authServiceMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the initial state', () => {
    expect(getStatus()).toContain(
      'Connection has not been checked yet.',
    );

    expect(getButton().disabled).toBe(false);
    expect(healthServiceMock.getReadiness).not.toHaveBeenCalled();
  });

  it('should display the loading state and disable the button', async () => {
    getButton().click();

    await fixture.whenStable();

    expect(getStatus()).toContain('Checking connection...');
    expect(getButton().disabled).toBe(true);
  });

  it('should display the success state', async () => {
    getButton().click();

    response$.next(successResponse);
    response$.complete();

    await fixture.whenStable();

    expect(getStatus()).toContain(
      'API and database are connected successfully.',
    );

    expect(getButton().disabled).toBe(false);
  });

  it('should display the error state', async () => {
    getButton().click();

    response$.error(new Error('Connection failed'));

    await fixture.whenStable();

    expect(getStatus()).toContain(
      'Unable to connect to the API or database.',
    );

    expect(getButton().disabled).toBe(false);
  });

  it('should recover after a failed connection attempt', async () => {
    getButton().click();

    response$.error(new Error('Connection failed'));

    await fixture.whenStable();

    expect(getStatus()).toContain(
      'Unable to connect to the API or database.',
    );

    const retryResponse$ = new Subject<HealthResponse>();

    healthServiceMock.getReadiness.mockReturnValue(
      retryResponse$.asObservable(),
    );

    getButton().click();

    retryResponse$.next(successResponse);
    retryResponse$.complete();

    await fixture.whenStable();

    expect(getStatus()).toContain(
      'API and database are connected successfully.',
    );

    expect(healthServiceMock.getReadiness)
      .toHaveBeenCalledTimes(2);
  });

  it('should prevent duplicate requests while loading', async () => {
    const button = getButton();

    button.click();
    button.click();

    await fixture.whenStable();

    button.click();

    expect(healthServiceMock.getReadiness)
      .toHaveBeenCalledTimes(1);
  });

  it('should display the authentication initialization state', () => {
    expect(getAuthStatus()).toContain(
      'Initializing Firebase Authentication...',
    );
  });

  it('should display the unauthenticated state', async () => {
    authServiceMock.isInitializing.set(false);

    await fixture.whenStable();

    expect(getAuthStatus()).toContain(
      'Authentication initialized. No user is signed in.',
    );
  });

  it('should display the authenticated state', async () => {
    authServiceMock.user.set({
      uid: 'test-user-001',
      email: 'adopter@example.com',
      emailVerified: true,
    } as User);

    authServiceMock.isInitializing.set(false);

    await fixture.whenStable();

    expect(getAuthStatus()).toContain(
      'User is authenticated.',
    );
  });
});