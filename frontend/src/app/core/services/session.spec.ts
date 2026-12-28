import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { User } from 'firebase/auth';

import { SessionService } from './session';
import { AuthService } from './auth';
import { ProfileService, type UserProfile } from './profile';

describe('SessionService', () => {
    let service: SessionService;

    const currentUser = signal<User | null>(null);
    const initializing = signal(true);

    const mockUser = {
        uid: 'firebase-user-123',
        email: 'adopter@example.com',
        emailVerified: true,
    } as User;

    const anotherUser = {
        uid: 'firebase-user-456',
        email: 'another@example.com',
        emailVerified: true,
    } as User;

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

    const anotherProfile: UserProfile = {
        ...profile,
        id: 'database-user-456',
        firstName: 'Another',
        email: 'another@example.com',
    };

    const authServiceMock = {
        user: currentUser.asReadonly(),
        isInitializing: initializing.asReadonly(),
        login: vi.fn(),
        logout: vi.fn(),
    };

    const profileServiceMock = {
        getProfile: vi.fn(),
    };

    beforeEach(() => {
        vi.resetAllMocks();

        currentUser.set(null);
        initializing.set(true);

        authServiceMock.login.mockImplementation(async () => {
            currentUser.set(mockUser);
            return mockUser;
        });

        authServiceMock.logout.mockImplementation(async () => {
            currentUser.set(null);
        });

        profileServiceMock.getProfile.mockResolvedValue(profile);

        TestBed.configureTestingModule({
            providers: [
                SessionService,
                {
                    provide: AuthService,
                    useValue: authServiceMock,
                },
                {
                    provide: ProfileService,
                    useValue: profileServiceMock,
                },
            ],
        });

        service = TestBed.inject(SessionService);
    });

    async function restoreSession(): Promise<void> {
        currentUser.set(mockUser);
        initializing.set(false);

        TestBed.tick();

        await Promise.resolve();
        await Promise.resolve();
    }

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should start in the initializing state', () => {
        expect(service.status()).toBe('initializing');
        expect(service.profile()).toBeNull();
        expect(service.role()).toBeNull();
        expect(service.isLoading()).toBe(true);
        expect(service.isAuthenticated()).toBe(false);
    });

    it('should become anonymous when no Firebase user exists', () => {
        initializing.set(false);

        TestBed.tick();

        expect(service.status()).toBe('anonymous');
        expect(service.isAuthenticated()).toBe(false);
        expect(service.isLoading()).toBe(false);
        expect(profileServiceMock.getProfile).not.toHaveBeenCalled();
    });

    it('should restore an existing authenticated session', async () => {
        await restoreSession();

        expect(profileServiceMock.getProfile)
            .toHaveBeenCalledExactlyOnceWith(mockUser);

        expect(service.profile()).toEqual(profile);
        expect(service.status()).toBe('authenticated');
        expect(service.isAuthenticated()).toBe(true);
        expect(service.role()).toBe('ADOPTER');
    });

    it('should authenticate a user and retrieve the profile', async () => {
        initializing.set(false);

        TestBed.tick();

        const result = await service.login(
            'adopter@example.com',
            'TestPassword123!',
        );

        expect(authServiceMock.login)
            .toHaveBeenCalledExactlyOnceWith(
                'adopter@example.com',
                'TestPassword123!',
            );

        expect(profileServiceMock.getProfile)
            .toHaveBeenCalledExactlyOnceWith(mockUser);

        expect(result).toEqual(profile);
        expect(service.profile()).toEqual(profile);
        expect(service.isAuthenticated()).toBe(true);
    });

    it.each(['ADOPTER', 'SHELTER', 'ADMIN'] as const)(
        'should expose the %s role',
        async (role) => {
            profileServiceMock.getProfile.mockResolvedValue({
                ...profile,
                role,
            });

            await restoreSession();

            expect(service.role()).toBe(role);
        },
    );

    it('should handle invalid login credentials', async () => {
        const error = new Error('Invalid credentials');

        authServiceMock.login.mockRejectedValue(error);

        await expect(
            service.login(
                'adopter@example.com',
                'WrongPassword!',
            ),
        ).rejects.toBe(error);

        expect(service.profile()).toBeNull();
        expect(service.isAuthenticated()).toBe(false);
        expect(service.status()).toBe('error');

        expect(profileServiceMock.getProfile)
            .not.toHaveBeenCalled();
    });

    it('should clear the session if profile retrieval fails during login', async () => {
        const error = new Error('Profile not found');

        profileServiceMock.getProfile.mockRejectedValue(error);

        await expect(
            service.login(
                'adopter@example.com',
                'TestPassword123!',
            ),
        ).rejects.toBe(error);

        expect(authServiceMock.logout).toHaveBeenCalledOnce();
        expect(service.profile()).toBeNull();
        expect(service.isAuthenticated()).toBe(false);
        expect(service.status()).toBe('error');
    });

    it('should handle errors when restoring a session', async () => {
        profileServiceMock.getProfile.mockRejectedValue(
            new Error('Profile retrieval failed'),
        );

        await restoreSession();

        expect(service.status()).toBe('error');
        expect(service.profile()).toBeNull();
        expect(service.isAuthenticated()).toBe(false);
        expect(service.error()).not.toBeNull();
    });

    it('should logout and clear private session data', async () => {
        await restoreSession();

        await service.logout();

        expect(authServiceMock.logout).toHaveBeenCalledOnce();
        expect(service.profile()).toBeNull();
        expect(service.role()).toBeNull();
        expect(service.error()).toBeNull();
        expect(service.status()).toBe('anonymous');
        expect(service.isAuthenticated()).toBe(false);
    });

    it('should clear private data when Firebase removes the user', async () => {
        await restoreSession();

        currentUser.set(null);

        TestBed.tick();

        expect(service.profile()).toBeNull();
        expect(service.role()).toBeNull();
        expect(service.status()).toBe('anonymous');
        expect(service.isAuthenticated()).toBe(false);
    });

    it('should prevent private access if logout fails', async () => {
        await restoreSession();

        const error = new Error('Logout failed');

        authServiceMock.logout.mockRejectedValue(error);

        await expect(service.logout()).rejects.toBe(error);

        expect(service.profile()).toBeNull();
        expect(service.role()).toBeNull();
        expect(service.status()).toBe('error');
        expect(service.isAuthenticated()).toBe(false);
    });

    it('should ignore a pending profile response after logout', async () => {
        let resolveProfile!: (value: UserProfile) => void;

        profileServiceMock.getProfile.mockReturnValue(
            new Promise<UserProfile>((resolve) => {
                resolveProfile = resolve;
            }),
        );

        currentUser.set(mockUser);
        initializing.set(false);

        TestBed.tick();

        expect(service.status()).toBe('loading');

        await service.logout();

        resolveProfile(profile);

        await Promise.resolve();
        await Promise.resolve();

        expect(service.profile()).toBeNull();
        expect(service.status()).toBe('anonymous');
        expect(service.isAuthenticated()).toBe(false);
    });

    it('should not retrieve the profile twice after login', async () => {
        initializing.set(false);

        TestBed.tick();

        await service.login(
            'adopter@example.com',
            'TestPassword123!',
        );

        TestBed.tick();

        await Promise.resolve();
        await Promise.resolve();

        expect(profileServiceMock.getProfile)
            .toHaveBeenCalledExactlyOnceWith(mockUser);

        expect(service.isAuthenticated()).toBe(true);
    });

    it('should immediately hide the previous profile when the user changes', async () => {
        await restoreSession();

        expect(service.profile()).toEqual(profile);

        profileServiceMock.getProfile.mockResolvedValue(
            anotherProfile,
        );

        currentUser.set(anotherUser);

        expect(service.profile()).toBeNull();
        expect(service.role()).toBeNull();
        expect(service.isAuthenticated()).toBe(false);

        TestBed.tick();

        await Promise.resolve();
        await Promise.resolve();

        expect(service.profile()).toEqual(anotherProfile);
        expect(service.isAuthenticated()).toBe(true);
    });

    it('should recover the profile after registration is completed', async () => {
        profileServiceMock.getProfile.mockRejectedValueOnce(
            new Error('Profile not found'),
        );

        await restoreSession();

        expect(service.status()).toBe('error');
        expect(service.profile()).toBeNull();
        expect(authServiceMock.logout).not.toHaveBeenCalled();

        profileServiceMock.getProfile.mockResolvedValue(profile);

        const result = await service.refreshProfile();

        expect(result).toEqual(profile);
        expect(service.profile()).toEqual(profile);
        expect(service.status()).toBe('authenticated');
        expect(service.isAuthenticated()).toBe(true);
        expect(service.error()).toBeNull();
    });

    it('should not sign out an existing Firebase user after invalid credentials', async () => {
        await restoreSession();

        const error = new Error('Invalid credentials');

        authServiceMock.login.mockRejectedValue(error);

        await expect(
            service.login(
                'another@example.com',
                'WrongPassword!',
            ),
        ).rejects.toBe(error);

        expect(authServiceMock.logout).not.toHaveBeenCalled();
        expect(currentUser()).toBe(mockUser);
        expect(service.profile()).toBeNull();
        expect(service.isAuthenticated()).toBe(false);
    });

    it('should ignore an outdated profile response when the user changes', async () => {
        let resolveOldProfile!: (value: UserProfile) => void;

        profileServiceMock.getProfile.mockReturnValueOnce(
            new Promise<UserProfile>((resolve) => {
                resolveOldProfile = resolve;
            }),
        );

        currentUser.set(mockUser);
        initializing.set(false);

        TestBed.tick();

        expect(service.status()).toBe('loading');

        profileServiceMock.getProfile.mockResolvedValue(
            anotherProfile,
        );

        currentUser.set(anotherUser);

        TestBed.tick();

        await Promise.resolve();
        await Promise.resolve();

        expect(service.profile()).toEqual(anotherProfile);

        resolveOldProfile(profile);

        await Promise.resolve();
        await Promise.resolve();

        expect(service.profile()).toEqual(anotherProfile);
        expect(service.status()).toBe('authenticated');
        expect(service.isAuthenticated()).toBe(true);
    });

    it('should accept a registered profile after a failed profile lookup', async () => {
        profileServiceMock.getProfile.mockRejectedValueOnce(
            new Error('Profile not found'),
        );

        await restoreSession();

        expect(service.status()).toBe('error');

        service.acceptRegisteredProfile(mockUser.uid, profile);

        TestBed.tick();

        expect(service.profile()).toEqual(profile);
        expect(service.status()).toBe('authenticated');
        expect(service.isAuthenticated()).toBe(true);
        expect(service.error()).toBeNull();

        expect(profileServiceMock.getProfile)
            .toHaveBeenCalledExactlyOnceWith(mockUser);
    });

    it('should ignore a registered profile belonging to another user', async () => {
        await restoreSession();

        service.acceptRegisteredProfile(
            anotherUser.uid,
            anotherProfile,
        );

        expect(service.profile()).toEqual(profile);
        expect(service.role()).toBe('ADOPTER');
        expect(service.isAuthenticated()).toBe(true);
    });

    it('should ignore a registered profile without an active user', () => {
        initializing.set(false);
        TestBed.tick();

        service.acceptRegisteredProfile(mockUser.uid, profile);

        expect(service.profile()).toBeNull();
        expect(service.status()).toBe('anonymous');
        expect(service.isAuthenticated()).toBe(false);
    });

    it('should ignore an outdated profile response after registration', async () => {
        let resolveProfile!: (value: UserProfile) => void;

        profileServiceMock.getProfile.mockReturnValueOnce(
            new Promise<UserProfile>((resolve) => {
                resolveProfile = resolve;
            }),
        );

        currentUser.set(mockUser);
        initializing.set(false);
        TestBed.tick();

        expect(service.status()).toBe('loading');

        service.acceptRegisteredProfile(mockUser.uid, profile);

        resolveProfile({
            ...profile,
            firstName: 'Outdated name',
        });

        await Promise.resolve();
        await Promise.resolve();

        expect(service.profile()).toEqual(profile);
        expect(service.status()).toBe('authenticated');
    });

    it('should ignore an outdated profile error after registration', async () => {
        let rejectProfile!: (reason: Error) => void;

        profileServiceMock.getProfile.mockReturnValueOnce(
            new Promise<UserProfile>((_, reject) => {
                rejectProfile = reject;
            }),
        );

        currentUser.set(mockUser);
        initializing.set(false);
        TestBed.tick();

        service.acceptRegisteredProfile(mockUser.uid, profile);

        rejectProfile(new Error('Profile not found'));

        await Promise.resolve();
        await Promise.resolve();

        expect(service.profile()).toEqual(profile);
        expect(service.status()).toBe('authenticated');
        expect(service.error()).toBeNull();
    });

    it('should ignore a registered profile while logout is in progress', async () => {
        await restoreSession();

        let completeLogout!: () => void;

        authServiceMock.logout.mockImplementationOnce(
            () => new Promise<void>((resolve) => {
                completeLogout = () => {
                    currentUser.set(null);
                    resolve();
                };
            }),
        );

        const logout = service.logout();

        service.acceptRegisteredProfile(mockUser.uid, profile);

        expect(service.profile()).toBeNull();
        expect(service.isAuthenticated()).toBe(false);

        completeLogout();
        await logout;

        expect(service.status()).toBe('anonymous');
    });

    it('should allow private access to a verified authenticated user', async () => {
        await restoreSession();

        expect(service.isAuthenticated()).toBe(true);
        expect(service.canAccessPrivateRoutes()).toBe(true);
    });

    it('should deny private access to a restored unverified account', async () => {
        currentUser.set({
            ...mockUser,
            emailVerified: false,
        } as User);

        initializing.set(false);
        TestBed.tick();

        await Promise.resolve();
        await Promise.resolve();

        expect(service.profile()).toEqual(profile);
        expect(service.isAuthenticated()).toBe(true);
        expect(service.canAccessPrivateRoutes()).toBe(false);
    });

    it('should deny private access without an authenticated user', () => {
        initializing.set(false);
        TestBed.tick();

        expect(service.canAccessPrivateRoutes()).toBe(false);
    });

    it('should revoke private access after logout', async () => {
        await restoreSession();

        expect(service.canAccessPrivateRoutes()).toBe(true);

        await service.logout();

        expect(service.canAccessPrivateRoutes()).toBe(false);
    });

    it('should allow private access after logging in with the verified account', async () => {
        currentUser.set({
            ...mockUser,
            emailVerified: false,
        } as User);

        initializing.set(false);
        TestBed.tick();

        await Promise.resolve();
        await Promise.resolve();

        expect(service.canAccessPrivateRoutes()).toBe(false);

        await service.login(
            'adopter@example.com',
            'TestPassword123!',
        );

        expect(service.canAccessPrivateRoutes()).toBe(true);
    });
});