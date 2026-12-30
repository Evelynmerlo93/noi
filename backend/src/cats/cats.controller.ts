import {
    BadRequestException,
    Body,
    Controller,
    FileTypeValidator,
    ForbiddenException,
    Get,
    MaxFileSizeValidator,
    Param,
    ParseFilePipe,
    Post,
    Req,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';

import { FirebaseAuthGuard } from '../firebase/guards/firebase-auth/firebase-auth.guard.js';
import { VerifiedEmailGuard } from '../firebase/guards/verified-email/verified-email.guard.js';
import { ApprovedShelterGuard } from '../auth/guards/approved-shelter/approved-shelter.guard.js';

import type {
    ApprovedShelterRequest,
} from '../auth/guards/approved-shelter/approved-shelter.guard.js';

import { MAX_CAT_IMAGE_SIZE } from '../cloudinary/cloudinary.service.js';

import { CatsService } from './cats.service.js';
import { CreateCatDto } from './dto/create-cat.dto.js';

@Controller('cats')
export class CatsController {
    constructor(
        private readonly catsService: CatsService,
    ) {}

    @Get()
    findAvailable() {
        return this.catsService.findAvailable();
    }

    @Get(':id')
    findById(
        @Param('id') id: string,
    ) {
        return this.catsService.findById(id);
    }

    @Post()
    @UseGuards(
        FirebaseAuthGuard,
        VerifiedEmailGuard,
        ApprovedShelterGuard,
    )
    @UseInterceptors(
        FileInterceptor('photo', {
            limits: {
                fileSize: MAX_CAT_IMAGE_SIZE + 1,
                files: 1,
                fields: 1,
                fieldSize: 32 * 1024,
                parts: 3,
            },
        }),
    )
    create(
        @Req() request: ApprovedShelterRequest,
        @Body() body: Record<string, unknown>,
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({
                        maxSize: MAX_CAT_IMAGE_SIZE + 1,
                    }),
                    new FileTypeValidator({
                        fileType: /^image\/(jpeg|png|webp)$/,
                    }),
                ],
                fileIsRequired: true,
            }),
        )
        photo: Express.Multer.File,
    ) {
        if (!request.approvedShelterId) {
            throw new ForbiddenException(
                'An approved shelter is required',
            );
        }

        const dto = this.parsePublicationData(body);

        return this.catsService.create(
            request.approvedShelterId,
            dto,
            photo.buffer,
        );
    }

    private parsePublicationData(
        body: Record<string, unknown>,
    ): CreateCatDto {
        if (
            !body ||
            typeof body.data !== 'string' ||
            Object.keys(body).length !== 1
        ) {
            throw new BadRequestException(
                'Publication data is required',
            );
        }

        let parsedData: unknown;

        try {
            parsedData = JSON.parse(body.data);
        } catch {
            throw new BadRequestException(
                'Invalid publication data format',
            );
        }

        if (
            !parsedData ||
            typeof parsedData !== 'object' ||
            Array.isArray(parsedData)
        ) {
            throw new BadRequestException(
                'Invalid publication data',
            );
        }

        const dto = plainToInstance(
            CreateCatDto,
            parsedData,
        );

        const errors = validateSync(dto, {
            whitelist: true,
            forbidNonWhitelisted: true,
            forbidUnknownValues: true,
        });

        if (errors.length) {
            const messages = errors.flatMap(error =>
                Object.values(error.constraints ?? {}),
            );

            throw new BadRequestException(messages);
        }

        return dto;
    }
}