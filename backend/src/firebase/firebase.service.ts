import 'dotenv/config';
import { Injectable, OnModuleDestroy } from '@nestjs/common';
import {
    cert,
    initializeApp,
    deleteApp,
    type App,
} from 'firebase-admin/app';
import {
    getAuth,
    type Auth,
    type DecodedIdToken,
} from 'firebase-admin/auth';

@Injectable()
export class FirebaseService implements OnModuleDestroy {
    private readonly app: App;
    private readonly auth: Auth;

    constructor() {
        const projectId = process.env.FIREBASE_PROJECT_ID;
        const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
        const privateKey = process.env.FIREBASE_PRIVATE_KEY;

        if (!projectId || !clientEmail || !privateKey) {
            throw new Error('Firebase Admin credentials are not configured');
        }

        this.app = initializeApp(
            {
                credential: cert({
                    projectId,
                    clientEmail,
                    privateKey: privateKey.replace(/\\n/g, '\n'),
                }),
            },
            'noi-admin',
        );

        this.auth = getAuth(this.app);
    }

    async verifyIdToken(token: string): Promise<DecodedIdToken> {
        return this.auth.verifyIdToken(token);
    }

    async onModuleDestroy(): Promise<void> {
        await deleteApp(this.app);
    }
}