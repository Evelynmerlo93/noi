import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    sendEmailVerification,
    signInWithEmailAndPassword,
    signOut,
    type Auth,
    type User,
    type UserCredential,
} from 'firebase/auth';

import { AuthService } from './auth';
import { FIREBASE_AUTH } from '../providers/firebase.provider';

vi.mock('firebase/auth', () => ({
    onAuthStateChanged: vi.fn(),
    createUserWithEmailAndPassword: vi.fn(),
    sendEmailVerification: vi.fn(),
    signInWithEmailAndPassword: vi.fn(),
    signOut: vi.fn(),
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

    const unverifiedUser = {
        ...mockUser,
        emailVerified: false,
    } as User;

    beforeEach(() => {
        vi.resetAllMocks();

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

    describe('Authentication state', () => {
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

    describe('Account creation', () => {
        it('should create an account and return the Firebase user', async () => {
            vi.mocked(createUserWithEmailAndPassword).mockResolvedValue({
                user: unverifiedUser,
            } as UserCredential);

            const result = await service.createAccount(
                'adopter@example.com',
                'TestPassword123!',
            );

            expect(createUserWithEmailAndPassword)
                .toHaveBeenCalledExactlyOnceWith(
                    mockAuth,
                    'adopter@example.com',
                    'TestPassword123!',
                );

            expect(result).toBe(unverifiedUser);
        });

        it('should propagate account creation errors', async () => {
            const error = new Error('Email already in use');

            vi.mocked(createUserWithEmailAndPassword)
                .mockRejectedValue(error);

            await expect(
                service.createAccount(
                    'adopter@example.com',
                    'TestPassword123!',
                ),
            ).rejects.toBe(error);
        });
    });

    describe('Login', () => {
        it('should authenticate a user with email and password', async () => {
            vi.mocked(signInWithEmailAndPassword).mockResolvedValue({
                user: mockUser,
            } as UserCredential);

            const result = await service.login(
                'adopter@example.com',
                'TestPassword123!',
            );

            expect(signInWithEmailAndPassword)
                .toHaveBeenCalledExactlyOnceWith(
                    mockAuth,
                    'adopter@example.com',
                    'TestPassword123!',
                );

            expect(result).toBe(mockUser);
        });

        it('should update the user immediately after successful login', async () => {
            authStateCallback(null);

            vi.mocked(signInWithEmailAndPassword).mockResolvedValue({
                user: mockUser,
            } as UserCredential);

            expect(service.user()).toBeNull();

            await service.login(
                'adopter@example.com',
                'TestPassword123!',
            );

            expect(service.user()).toBe(mockUser);
            expect(service.isInitializing()).toBe(false);
        });

        it('should normalize the email before login', async () => {
            vi.mocked(signInWithEmailAndPassword).mockResolvedValue({
                user: mockUser,
            } as UserCredential);

            await service.login(
                ' Adopter@Example.com ',
                'TestPassword123!',
            );

            expect(signInWithEmailAndPassword)
                .toHaveBeenCalledExactlyOnceWith(
                    mockAuth,
                    'adopter@example.com',
                    'TestPassword123!',
                );
        });

        it('should propagate login errors', async () => {
            const error = new Error('Invalid credentials');

            vi.mocked(signInWithEmailAndPassword)
                .mockRejectedValue(error);

            await expect(
                service.login(
                    'adopter@example.com',
                    'WrongPassword!',
                ),
            ).rejects.toBe(error);
        });
    });

    describe('Logout', () => {
        it('should sign out and clear the authenticated user', async () => {
            authStateCallback(mockUser);

            vi.mocked(signOut).mockResolvedValue(undefined);

            await service.logout();

            expect(signOut)
                .toHaveBeenCalledExactlyOnceWith(mockAuth);

            expect(service.user()).toBeNull();
        });

        it('should preserve the authenticated user if logout fails', async () => {
            authStateCallback(mockUser);

            const error = new Error('Logout failed');

            vi.mocked(signOut).mockRejectedValue(error);

            await expect(service.logout()).rejects.toBe(error);

            expect(service.user()).toBe(mockUser);
        });
    });

    describe('Email verification', () => {
        it('should send a verification email to an unverified user', async () => {
            vi.mocked(sendEmailVerification).mockResolvedValue(undefined);

            await service.sendVerificationEmail(unverifiedUser);

            expect(sendEmailVerification)
                .toHaveBeenCalledExactlyOnceWith(unverifiedUser);
        });

        it('should not send a verification email to a verified user', async () => {
            await service.sendVerificationEmail(mockUser);

            expect(sendEmailVerification).not.toHaveBeenCalled();
        });

        it('should propagate email verification errors', async () => {
            const error = new Error('Verification email failed');

            vi.mocked(sendEmailVerification).mockRejectedValue(error);

            await expect(
                service.sendVerificationEmail(unverifiedUser),
            ).rejects.toBe(error);
        });
    });
});