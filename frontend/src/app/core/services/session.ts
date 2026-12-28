import {
    computed,
    effect,
    inject,
    Injectable,
    signal,
    untracked,
} from '@angular/core';
import type { User } from 'firebase/auth';

import { AuthService } from './auth';
import { ProfileService, type UserProfile } from './profile';

export type SessionStatus =
    | 'initializing'
    | 'anonymous'
    | 'loading'
    | 'authenticated'
    | 'error';

@Injectable({
    providedIn: 'root',
})
export class SessionService {
    private readonly authService = inject(AuthService);
    private readonly profileService = inject(ProfileService);

    private readonly currentProfile = signal<UserProfile | null>(null);
    private readonly profileUid = signal<string | null>(null);
    private readonly currentStatus = signal<SessionStatus>('initializing');
    private readonly currentError = signal<string | null>(null);

    private requestId = 0;
    private operationInProgress = false;
    private observedUid: string | null | undefined;

    readonly user = this.authService.user;

    readonly profile = computed(() => {
        const uid = this.user()?.uid;

        return uid && uid === this.profileUid()
            ? this.currentProfile()
            : null;
    });

    readonly status = this.currentStatus.asReadonly();
    readonly error = this.currentError.asReadonly();

    readonly role = computed(() => this.profile()?.role ?? null);

    readonly isAuthenticated = computed(
        () =>
            this.status() === 'authenticated' &&
            this.profile() !== null,
    );

    readonly canAccessPrivateRoutes = computed(
        () =>
            this.isAuthenticated() &&
            this.user()?.emailVerified === true,
    );

    readonly isLoading = computed(
        () =>
            this.status() === 'initializing' ||
            this.status() === 'loading',
    );

    constructor() {
        effect(() => {
            const initializing = this.authService.isInitializing();
            const user = this.authService.user();

            if (initializing) {
                return;
            }

            untracked(() => {
                if (this.operationInProgress) {
                    return;
                }

                const uid = user?.uid ?? null;

                if (this.observedUid === uid) {
                    return;
                }

                this.observedUid = uid;

                if (!user) {
                    this.clearSession();
                    return;
                }

                void this.loadProfile(user).catch(() => {
                    // The session error is handled by loadProfile.
                });
            });
        });
    }

    async login(
        email: string,
        password: string,
    ): Promise<UserProfile> {
        if (this.operationInProgress) {
            throw new Error('Another session operation is in progress');
        }

        this.operationInProgress = true;
        this.requestId++;

        this.clearProfile();
        this.currentError.set(null);
        this.currentStatus.set('loading');

        let authenticatedUser: User | null = null;

        try {
            authenticatedUser = await this.authService.login(
                email,
                password,
            );

            this.observedUid = authenticatedUser.uid;

            return await this.loadProfile(authenticatedUser);
        } catch (error) {
            this.requestId++;

            this.clearProfile();

            if (
                authenticatedUser &&
                this.user()?.uid === authenticatedUser.uid
            ) {
                try {
                    await this.authService.logout();
                } catch {
                    // Private session data remains cleared.
                }
            }

            this.observedUid = this.user()?.uid ?? null;

            this.currentStatus.set('error');
            this.currentError.set(
                'No se ha podido iniciar sesión.',
            );

            throw error;
        } finally {
            this.operationInProgress = false;
        }
    }

    async logout(): Promise<void> {
        if (this.operationInProgress) {
            throw new Error('Another session operation is in progress');
        }

        this.operationInProgress = true;
        this.requestId++;

        this.clearProfile();
        this.currentError.set(null);
        this.currentStatus.set('loading');

        try {
            await this.authService.logout();

            this.observedUid = null;
            this.clearSession();
        } catch (error) {
            this.observedUid = this.user()?.uid ?? null;

            this.currentStatus.set('error');
            this.currentError.set(
                'No se ha podido cerrar sesión.',
            );

            throw error;
        } finally {
            this.operationInProgress = false;
        }
    }

    async refreshProfile(): Promise<UserProfile> {
        const user = this.user();

        if (!user || this.operationInProgress) {
            throw new Error('No available user session');
        }

        this.observedUid = user.uid;

        return this.loadProfile(user);
    }

    acceptRegisteredProfile(
        uid: string,
        profile: UserProfile,
    ): void {
        if (
            this.operationInProgress ||
            this.user()?.uid !== uid
        ) {
            return;
        }

        this.requestId++;
        this.observedUid = uid;

        this.currentProfile.set(profile);
        this.profileUid.set(uid);
        this.currentError.set(null);
        this.currentStatus.set('authenticated');
    }

    private async loadProfile(user: User): Promise<UserProfile> {
        const requestId = ++this.requestId;

        this.clearProfile();
        this.currentError.set(null);
        this.currentStatus.set('loading');

        try {
            const profile = await this.profileService.getProfile(user);

            if (
                requestId !== this.requestId ||
                this.user()?.uid !== user.uid
            ) {
                throw new Error('Session has changed');
            }

            this.currentProfile.set(profile);
            this.profileUid.set(user.uid);
            this.currentStatus.set('authenticated');

            return profile;
        } catch (error) {
            if (requestId === this.requestId) {
                this.clearProfile();
                this.currentStatus.set('error');
                this.currentError.set(
                    'No se ha podido recuperar el perfil.',
                );
            }

            throw error;
        }
    }

    private clearProfile(): void {
        this.currentProfile.set(null);
        this.profileUid.set(null);
    }

    private clearSession(): void {
        this.requestId++;

        this.clearProfile();
        this.currentError.set(null);
        this.currentStatus.set('anonymous');
    }
}