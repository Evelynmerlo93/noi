import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module.js';
import { FirebaseModule } from '../firebase/firebase.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';

import { FavoritesController } from './favorites.controller.js';
import { FavoritesService } from './favorites.service.js';

@Module({
    imports: [
        AuthModule,
        FirebaseModule,
        PrismaModule,
    ],
    controllers: [
        FavoritesController,
    ],
    providers: [
        FavoritesService,
    ],
})
export class FavoritesModule {}