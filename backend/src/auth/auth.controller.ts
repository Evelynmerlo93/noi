import {
    Controller,
    Get,
    Req,
    UseGuards,
    UnauthorizedException,
} from '@nestjs/common';
import {
    FirebaseAuthGuard,
    type AuthenticatedRequest,
} from '../firebase/guards/firebase-auth/firebase-auth.guard.js';

@Controller('auth')
export class AuthController {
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
}