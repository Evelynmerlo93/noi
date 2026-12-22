import { Module } from '@nestjs/common';
import { FirebaseService } from './firebase.service.js';
import { FirebaseAuthGuard } from './guards/firebase-auth/firebase-auth.guard.js';

@Module({
  providers: [FirebaseService, FirebaseAuthGuard],
  exports: [FirebaseService, FirebaseAuthGuard],
})
export class FirebaseModule {}