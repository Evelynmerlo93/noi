import { Module } from '@nestjs/common';

import { AuthModule } from '../../auth/auth.module.js';
import { FirebaseModule } from '../../firebase/firebase.module.js';
import { PrismaModule } from '../../prisma/prisma.module.js';

import { ShelterVerificationController } from './shelter-verification.controller.js';
import { ShelterVerificationService } from './shelter-verification.service.js';

@Module({
  imports: [
    AuthModule,
    FirebaseModule,
    PrismaModule,
  ],
  controllers: [ShelterVerificationController],
  providers: [ShelterVerificationService],
})
export class ShelterVerificationModule {}
