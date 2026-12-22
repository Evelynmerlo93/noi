import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { onAuthStateChanged, type User } from 'firebase/auth';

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
}