import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';

import { FirebaseAuthGuard } from '../../firebase/guards/firebase-auth/firebase-auth.guard.js';
import { VerifiedEmailGuard } from '../../firebase/guards/verified-email/verified-email.guard.js';
import { RolesGuard } from '../../auth/guards/roles/roles.guard.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { Role } from '../../generated/prisma/enums.js';

import { ShelterVerificationService } from './shelter-verification.service.js';
import { UpdateShelterVerificationDto } from './dto/update-shelter-verification.dto.js';

@Controller('admin/shelters')
@UseGuards(
  FirebaseAuthGuard,
  VerifiedEmailGuard,
  RolesGuard,
)
@Roles(Role.ADMIN)
export class ShelterVerificationController {
  constructor(
    private readonly shelterVerificationService: ShelterVerificationService,
  ) {}

  @Get('pending')
  findPending() {
    return this.shelterVerificationService.findPending();
  }

  @Patch(':id/verification')
  updateVerification(
    @Param('id', new ParseUUIDPipe({ version: '4' }))
    shelterId: string,
    @Body(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    )
    dto: UpdateShelterVerificationDto,
  ) {
    return this.shelterVerificationService.updateVerification(
      shelterId,
      dto,
    );
  }
}
