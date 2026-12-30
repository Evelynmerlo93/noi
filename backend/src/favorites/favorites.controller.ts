import {
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseUUIDPipe,
    Put,
    Req,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';

import {
    FirebaseAuthGuard,
    type AuthenticatedRequest,
} from '../firebase/guards/firebase-auth/firebase-auth.guard.js';

import { VerifiedEmailGuard } from '../firebase/guards/verified-email/verified-email.guard.js';

import { RolesGuard } from '../auth/guards/roles/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { Role } from '../generated/prisma/enums.js';

import { FavoritesService } from './favorites.service.js';

@Controller('favorites')
@UseGuards(
    FirebaseAuthGuard,
    VerifiedEmailGuard,
    RolesGuard,
)
@Roles(Role.ADOPTER)
export class FavoritesController {
    constructor(
        private readonly favoritesService: FavoritesService,
    ) {}

    @Get()
    findAll(
        @Req() request: AuthenticatedRequest,
    ) {
        return this.favoritesService.findAll(
            this.getFirebaseUid(request),
        );
    }

    @Put(':catId')
    @HttpCode(HttpStatus.OK)
    add(
        @Req() request: AuthenticatedRequest,
        @Param(
            'catId',
            new ParseUUIDPipe({ version: '4' }),
        )
        catId: string,
    ) {
        return this.favoritesService.add(
            this.getFirebaseUid(request),
            catId,
        );
    }

    @Delete(':catId')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(
        @Req() request: AuthenticatedRequest,
        @Param(
            'catId',
            new ParseUUIDPipe({ version: '4' }),
        )
        catId: string,
    ) {
        return this.favoritesService.remove(
            this.getFirebaseUid(request),
            catId,
        );
    }

    private getFirebaseUid(
        request: AuthenticatedRequest,
    ): string {
        if (!request.user?.uid) {
            throw new UnauthorizedException(
                'Authentication required',
            );
        }

        return request.user.uid;
    }
}