import {
    BadGatewayException,
    BadRequestException,
    Injectable,
    ServiceUnavailableException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';

export const MAX_CAT_IMAGE_SIZE = 5 * 1024 * 1024;

export interface UploadedCatImage {
    publicId: string;
    secureUrl: string;
}

@Injectable()
export class CloudinaryService {
    private configure(): void {
        const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
        const apiKey = process.env.CLOUDINARY_API_KEY;
        const apiSecret = process.env.CLOUDINARY_API_SECRET;

        if (!cloudName || !apiKey || !apiSecret) {
            throw new ServiceUnavailableException(
                'Image storage is not configured',
            );
        }

        cloudinary.config({
            cloud_name: cloudName,
            api_key: apiKey,
            api_secret: apiSecret,
            secure: true,
        });
    }

    async uploadCatImage(
        buffer: Buffer,
    ): Promise<UploadedCatImage> {
        if (!buffer.length) {
            throw new BadRequestException(
                'An image is required',
            );
        }

        if (buffer.length > MAX_CAT_IMAGE_SIZE) {
            throw new BadRequestException(
                'The image exceeds the maximum size',
            );
        }

        this.configure();

        const publicId = `noi/cats/${randomUUID()}`;

        return new Promise<UploadedCatImage>((resolve, reject) => {
            try {
                const uploadStream = cloudinary.uploader.upload_stream(
                    {
                        resource_type: 'image',
                        public_id: publicId,
                        overwrite: false,
                        allowed_formats: [
                            'jpg',
                            'jpeg',
                            'png',
                            'webp',
                        ],
                        transformation: [
                            {
                                width: 1200,
                                height: 1200,
                                crop: 'limit',
                                quality: 'auto',
                            },
                        ],
                    },
                    (error, result) => {
                        if (
                            error ||
                            !result?.secure_url ||
                            !result?.public_id
                        ) {
                            reject(
                                new BadGatewayException(
                                    'Unable to upload the image',
                                ),
                            );

                            return;
                        }

                        resolve({
                            publicId: result.public_id,
                            secureUrl: result.secure_url,
                        });
                    },
                );

                uploadStream.once('error', () => {
                    reject(
                        new BadGatewayException(
                            'Unable to upload the image',
                        ),
                    );
                });

                uploadStream.end(buffer);
            } catch {
                reject(
                    new BadGatewayException(
                        'Unable to upload the image',
                    ),
                );
            }
        });
    }

    async deleteImage(publicId: string): Promise<void> {
        this.configure();

        try {
            const response: { result?: string } =
                await cloudinary.uploader.destroy(publicId, {
                    resource_type: 'image',
                    invalidate: true,
                });

            if (
                response.result !== 'ok' &&
                response.result !== 'not found'
            ) {
                throw new Error('Image deletion failed');
            }
        } catch {
            throw new BadGatewayException(
                'Unable to delete the image',
            );
        }
    }
}