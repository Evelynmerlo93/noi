import { Module } from '@nestjs/common';

import { FirebaseService } from './firebase.service.js';
import { FirebaseAuthGuard } from './guards/firebase-auth/firebase-auth.guard.js';
import { VerifiedEmailGuard } from './guards/verified-email/verified-email.guard.js';

@Module({
  providers: [
    FirebaseService,
    FirebaseAuthGuard,
    VerifiedEmailGuard,
  ],
  exports: [
    FirebaseService,
    FirebaseAuthGuard,
    VerifiedEmailGuard,
  ],
})
export class FirebaseModule {}