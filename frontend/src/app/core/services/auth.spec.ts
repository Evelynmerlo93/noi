import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type {
    Auth,
    User,
    UserCredential,
} from 'firebase/auth';

import {
    AuthService,
    FIREBASE_AUTH_OPERATIONS,
} from './auth';

import { FIREBASE_AUTH } from '../providers/firebase.provider';

describe('AuthService', () => {
    let service: AuthService;
    let authStateCallback: (user: User | null) => void;

    const unsubscribe = vi.fn();
    const mockAuth = {} as Auth;

    const operationsMock = {
        onAuthStateChanged: vi.fn(),
        createUserWithEmailAndPassword: vi.fn(),
        signInWithEmailAndPassword: vi.fn(),
        signOut: vi.fn(),
        sendEmailVerification: vi.fn(),
    };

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

        operationsMock.onAuthStateChanged.mockImplementation(
            (
                _auth: Auth,
                callback: (user: User | null) => void,
            ) => {
                authStateCallback = callback;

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
                {
                    provide: FIREBASE_AUTH_OPERATIONS,
                    useValue: operationsMock,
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
            operationsMock.createUserWithEmailAndPassword
                .mockResolvedValue({
                    user: unverifiedUser,
                } as UserCredential);

            const result = await service.createAccount(
                'adopter@example.com',
                'TestPassword123!',
            );

            expect(operationsMock.createUserWithEmailAndPassword)
                .toHaveBeenCalledExactlyOnceWith(
                    mockAuth,
                    'adopter@example.com',
                    'TestPassword123!',
                );

            expect(result).toBe(unverifiedUser);
        });

        it('should propagate account creation errors', async () => {
            const error = new Error('Email already in use');

            operationsMock.createUserWithEmailAndPassword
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
            operationsMock.signInWithEmailAndPassword
                .mockResolvedValue({
                    user: mockUser,
                } as UserCredential);

            const result = await service.login(
                'adopter@example.com',
                'TestPassword123!',
            );

            expect(operationsMock.signInWithEmailAndPassword)
                .toHaveBeenCalledExactlyOnceWith(
                    mockAuth,
                    'adopter@example.com',
                    'TestPassword123!',
                );

            expect(result).toBe(mockUser);
        });

        it('should update the user immediately after successful login', async () => {
            authStateCallback(null);

            operationsMock.signInWithEmailAndPassword
                .mockResolvedValue({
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
            operationsMock.signInWithEmailAndPassword
                .mockResolvedValue({
                    user: mockUser,
                } as UserCredential);

            await service.login(
                ' Adopter@Example.com ',
                'TestPassword123!',
            );

            expect(operationsMock.signInWithEmailAndPassword)
                .toHaveBeenCalledExactlyOnceWith(
                    mockAuth,
                    'adopter@example.com',
                    'TestPassword123!',
                );
        });

        it('should propagate login errors', async () => {
            const error = new Error('Invalid credentials');

            operationsMock.signInWithEmailAndPassword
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

            operationsMock.signOut.mockResolvedValue(undefined);

            await service.logout();

            expect(operationsMock.signOut)
                .toHaveBeenCalledExactlyOnceWith(mockAuth);

            expect(service.user()).toBeNull();
        });

        it('should preserve the authenticated user if logout fails', async () => {
            authStateCallback(mockUser);

            const error = new Error('Logout failed');

            operationsMock.signOut.mockRejectedValue(error);

            await expect(service.logout()).rejects.toBe(error);

            expect(service.user()).toBe(mockUser);
        });
    });

    describe('Email verification', () => {
        it('should send a verification email to an unverified user', async () => {
            operationsMock.sendEmailVerification
                .mockResolvedValue(undefined);

            await service.sendVerificationEmail(unverifiedUser);

            expect(operationsMock.sendEmailVerification)
                .toHaveBeenCalledExactlyOnceWith(unverifiedUser);
        });

        it('should not send a verification email to a verified user', async () => {
            await service.sendVerificationEmail(mockUser);

            expect(operationsMock.sendEmailVerification)
                .not.toHaveBeenCalled();
        });

        it('should propagate email verification errors', async () => {
            const error = new Error('Verification email failed');

            operationsMock.sendEmailVerification
                .mockRejectedValue(error);

            await expect(
                service.sendVerificationEmail(unverifiedUser),
            ).rejects.toBe(error);
        });
    });
});