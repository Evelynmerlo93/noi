import {
    DestroyRef,
    inject,
    Injectable,
    InjectionToken,
    signal,
} from '@angular/core';

import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    sendEmailVerification,
    signInWithEmailAndPassword,
    signOut,
    type User,
} from 'firebase/auth';

import { FIREBASE_AUTH } from '../providers/firebase.provider';

export interface FirebaseAuthOperations {
    onAuthStateChanged: typeof onAuthStateChanged;
    createUserWithEmailAndPassword: typeof createUserWithEmailAndPassword;
    signInWithEmailAndPassword: typeof signInWithEmailAndPassword;
    signOut: typeof signOut;
    sendEmailVerification: typeof sendEmailVerification;
}

export const FIREBASE_AUTH_OPERATIONS =
    new InjectionToken<FirebaseAuthOperations>(
        'Firebase authentication operations',
        {
            providedIn: 'root',
            factory: () => ({
                onAuthStateChanged,
                createUserWithEmailAndPassword,
                signInWithEmailAndPassword,
                signOut,
                sendEmailVerification,
            }),
        },
    );

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    private readonly auth = inject(FIREBASE_AUTH);
    private readonly operations = inject(FIREBASE_AUTH_OPERATIONS);
    private readonly destroyRef = inject(DestroyRef);

    private readonly currentUser = signal<User | null>(null);
    private readonly initializing = signal(true);

    readonly user = this.currentUser.asReadonly();
    readonly isInitializing = this.initializing.asReadonly();

    constructor() {
        const unsubscribe = this.operations.onAuthStateChanged(
            this.auth,
            (user) => {
                this.currentUser.set(user);
                this.initializing.set(false);
            },
        );

        this.destroyRef.onDestroy(unsubscribe);
    }

    async createAccount(
        email: string,
        password: string,
    ): Promise<User> {
        const credential =
            await this.operations.createUserWithEmailAndPassword(
                this.auth,
                email,
                password,
            );

        return credential.user;
    }

    async login(
        email: string,
        password: string,
    ): Promise<User> {
        const credential =
            await this.operations.signInWithEmailAndPassword(
                this.auth,
                email.trim().toLowerCase(),
                password,
            );

        this.currentUser.set(credential.user);

        return credential.user;
    }

    async logout(): Promise<void> {
        await this.operations.signOut(this.auth);

        this.currentUser.set(null);
    }

    async sendVerificationEmail(user: User): Promise<void> {
        if (!user.emailVerified) {
            await this.operations.sendEmailVerification(user);
        }
    }
}