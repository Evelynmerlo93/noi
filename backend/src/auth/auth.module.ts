import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { FirebaseModule } from '../firebase/firebase.module.js';

@Module({
  imports: [FirebaseModule],
  controllers: [AuthController],
})
export class AuthModule {}