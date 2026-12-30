import { Module } from '@nestjs/common';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { HealthModule } from './health/health.module.js';
import { FirebaseModule } from './firebase/firebase.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ShelterVerificationModule } from './admin/shelters/shelter-verification.module.js';
import { CatsModule } from './cats/cats.module.js';
import { FavoritesModule } from './favorites/favorites.module.js';

@Module({
    imports: [
        PrismaModule,
        HealthModule,
        FirebaseModule,
        AuthModule,
        ShelterVerificationModule,
        CatsModule,
        FavoritesModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}