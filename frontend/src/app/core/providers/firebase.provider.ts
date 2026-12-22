import { InjectionToken } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

import { environment } from '../../../environments/environment';

export const FIREBASE_AUTH = new InjectionToken<Auth>(
    'Firebase Authentication',
    {
        providedIn: 'root',
        factory: () => {
            const app = initializeApp(environment.firebase);
            const auth = getAuth(app);

            auth.languageCode = 'es';

            return auth;
        },
    },
);