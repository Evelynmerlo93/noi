import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module.js';
import { FirebaseModule } from '../firebase/firebase.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { CloudinaryModule } from '../cloudinary/cloudinary.module.js';

import { CatsController } from './cats.controller.js';
import { CatsService } from './cats.service.js';

@Module({
    imports: [
        AuthModule,
        FirebaseModule,
        PrismaModule,
        CloudinaryModule,
    ],
    controllers: [CatsController],
    providers: [CatsService],
})
export class CatsModule {}