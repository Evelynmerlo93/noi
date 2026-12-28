import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Post,
    Req,
    UnauthorizedException,
    UseGuards,
    ValidationPipe,
} from '@nestjs/common';

import {
    FirebaseAuthGuard,
    type AuthenticatedRequest,
} from '../firebase/guards/firebase-auth/firebase-auth.guard.js';

import { AuthService } from './auth.service.js';
import { RegisterAdopterDto } from './dto/register-adopter.dto.js';
import { RegisterShelterDto } from './dto/register-shelter.dto.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Get('me')
    @UseGuards(FirebaseAuthGuard)
    getMe(@Req() request: AuthenticatedRequest) {
        const user = request.user;

        if (!user) {
            throw new UnauthorizedException();
        }

        return {
            uid: user.uid,
            email: user.email ?? null,
            emailVerified: user.email_verified ?? false,
        };
    }

    @Get('profile')
    @UseGuards(FirebaseAuthGuard)
    getProfile(@Req() request: AuthenticatedRequest) {
        const user = request.user;

        if (!user) {
            throw new UnauthorizedException();
        }

        return this.authService.getProfile(user.uid);
    }

    @Post('register/adopter')
    @HttpCode(HttpStatus.OK)
    @UseGuards(FirebaseAuthGuard)
    registerAdopter(
        @Req() request: AuthenticatedRequest,
        @Body(
            new ValidationPipe({
                transform: true,
                whitelist: true,
                forbidNonWhitelisted: true,
            }),
        )
        dto: RegisterAdopterDto,
    ) {
        const user = request.user;

        if (!user) {
            throw new UnauthorizedException();
        }

        return this.authService.registerAdopter(user, dto);
    }

    @Post('register/shelter')
    @HttpCode(HttpStatus.OK)
    @UseGuards(FirebaseAuthGuard)
    registerShelter(
        @Req() request: AuthenticatedRequest,
        @Body(
            new ValidationPipe({
                transform: true,
                whitelist: true,
                forbidNonWhitelisted: true,
            }),
        )
        dto: RegisterShelterDto,
    ) {
        const user = request.user;

        if (!user) {
            throw new UnauthorizedException();
        }

        return this.authService.registerShelter(user, dto);
    }
}