import { Module } from '@nestjs/common';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { RolesGuard } from './guards/roles/roles.guard.js';
import { FirebaseModule } from '../firebase/firebase.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [FirebaseModule, PrismaModule],
  controllers: [AuthController],
  providers: [AuthService, RolesGuard],
  exports: [RolesGuard],
})
export class AuthModule {}