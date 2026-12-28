import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    sendEmailVerification,
    signInWithEmailAndPassword,
    signOut,
    type User,
} from 'firebase/auth';

import { FIREBASE_AUTH } from '../providers/firebase.provider';

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    private readonly auth = inject(FIREBASE_AUTH);
    private readonly destroyRef = inject(DestroyRef);

    private readonly currentUser = signal<User | null>(null);
    private readonly initializing = signal(true);

    readonly user = this.currentUser.asReadonly();
    readonly isInitializing = this.initializing.asReadonly();

    constructor() {
        const unsubscribe = onAuthStateChanged(this.auth, (user) => {
            this.currentUser.set(user);
            this.initializing.set(false);
        });

        this.destroyRef.onDestroy(unsubscribe);
    }

    async createAccount(email: string, password: string): Promise<User> {
        const credential = await createUserWithEmailAndPassword(
            this.auth,
            email,
            password,
        );

        return credential.user;
    }

    async login(email: string, password: string): Promise<User> {
        const credential = await signInWithEmailAndPassword(
            this.auth,
            email.trim().toLowerCase(),
            password,
        );

        this.currentUser.set(credential.user);

        return credential.user;
    }

    async logout(): Promise<void> {
        await signOut(this.auth);
        this.currentUser.set(null);
    }

    async sendVerificationEmail(user: User): Promise<void> {
        if (!user.emailVerified) {
            await sendEmailVerification(user);
        }
    }
}