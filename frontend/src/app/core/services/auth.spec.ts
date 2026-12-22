import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { onAuthStateChanged, type Auth, type User } from 'firebase/auth';

import { AuthService } from './auth';
import { FIREBASE_AUTH } from '../providers/firebase.provider';

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let authStateCallback: (user: User | null) => void;

  const unsubscribe = vi.fn();
  const mockAuth = {} as Auth;

  const mockUser = {
    uid: 'test-user-001',
    email: 'adopter@example.com',
    emailVerified: true,
  } as User;

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(onAuthStateChanged).mockImplementation(
      (_auth, callback) => {
        authStateCallback = callback as (user: User | null) => void;
        return unsubscribe;
      },
    );

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        {
          provide: FIREBASE_AUTH,
          useValue: mockAuth,
        },
      ],
    });

    service = TestBed.inject(AuthService);
  });

  it('should initialize with no user and a loading state', () => {
    expect(service.user()).toBeNull();
    expect(service.isInitializing()).toBe(true);
  });

  it('should update the state when a user is authenticated', () => {
    authStateCallback(mockUser);

    expect(service.user()).toEqual(mockUser);
    expect(service.isInitializing()).toBe(false);
  });

  it('should update the state when no user is authenticated', () => {
    authStateCallback(null);

    expect(service.user()).toBeNull();
    expect(service.isInitializing()).toBe(false);
  });

  it('should unsubscribe when the service is destroyed', () => {
    TestBed.resetTestingModule();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});