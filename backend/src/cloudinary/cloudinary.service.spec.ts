import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    BadGatewayException,
    BadRequestException,
    ServiceUnavailableException,
} from '@nestjs/common';

import { EventEmitter } from 'node:events';

import {
    CloudinaryService,
    MAX_CAT_IMAGE_SIZE,
} from './cloudinary.service.js';

const cloudinaryMock = vi.hoisted(() => ({
    config: vi.fn(),
    uploader: {
        upload_stream: vi.fn(),
        destroy: vi.fn(),
    },
}));

vi.mock('cloudinary', () => ({
    v2: cloudinaryMock,
}));

describe('CloudinaryService', () => {
    let service: CloudinaryService;

    const imageBuffer = Buffer.from('mock-image');

    const uploadResult = {
        public_id: 'noi/cats/test-cat',
        secure_url: 'https://res.cloudinary.com/test/image/upload/cat.jpg',
    };

    type UploadCallback = (
        error: Error | null,
        result?: typeof uploadResult,
    ) => void;

    beforeEach(() => {
        vi.resetAllMocks();

        vi.stubEnv('CLOUDINARY_CLOUD_NAME', 'test-cloud');
        vi.stubEnv('CLOUDINARY_API_KEY', 'test-api-key');
        vi.stubEnv('CLOUDINARY_API_SECRET', 'test-api-secret');

        service = new CloudinaryService();
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should upload an image and return its public ID and secure URL', async () => {
        const stream = Object.assign(new EventEmitter(), {
            end: vi.fn(),
        });

        cloudinaryMock.uploader.upload_stream.mockImplementation(
            (_options: unknown, callback: UploadCallback) => {
                stream.end.mockImplementation(() => {
                    callback(null, uploadResult);
                });

                return stream;
            },
        );

        await expect(service.uploadCatImage(imageBuffer))
            .resolves.toEqual({
                publicId: uploadResult.public_id,
                secureUrl: uploadResult.secure_url,
            });

        expect(cloudinaryMock.config)
            .toHaveBeenCalledWith({
                cloud_name: 'test-cloud',
                api_key: 'test-api-key',
                api_secret: 'test-api-secret',
                secure: true,
            });

        expect(cloudinaryMock.uploader.upload_stream)
            .toHaveBeenCalledWith(
                expect.objectContaining({
                    resource_type: 'image',
                    public_id: expect.stringMatching(/^noi\/cats\//),
                    overwrite: false,
                    allowed_formats: [
                        'jpg',
                        'jpeg',
                        'png',
                        'webp',
                    ],
                }),
                expect.any(Function),
            );

        expect(stream.end)
            .toHaveBeenCalledExactlyOnceWith(imageBuffer);
    });

    it('should reject an empty image', async () => {
        await expect(service.uploadCatImage(Buffer.alloc(0)))
            .rejects.toThrow(BadRequestException);

        expect(cloudinaryMock.uploader.upload_stream)
            .not.toHaveBeenCalled();
    });

    it('should reject an image exceeding the maximum size', async () => {
        const oversizedImage = Buffer.alloc(
            MAX_CAT_IMAGE_SIZE + 1,
        );

        await expect(service.uploadCatImage(oversizedImage))
            .rejects.toThrow(BadRequestException);

        expect(cloudinaryMock.uploader.upload_stream)
            .not.toHaveBeenCalled();
    });

    it.each([
        'CLOUDINARY_CLOUD_NAME',
        'CLOUDINARY_API_KEY',
        'CLOUDINARY_API_SECRET',
    ])(
        'should reject uploads when %s is missing',
        async (environmentVariable) => {
            vi.stubEnv(environmentVariable, '');

            await expect(service.uploadCatImage(imageBuffer))
                .rejects.toThrow(ServiceUnavailableException);

            expect(cloudinaryMock.uploader.upload_stream)
                .not.toHaveBeenCalled();
        },
    );

    it('should handle unsuccessful uploads', async () => {
        const stream = Object.assign(new EventEmitter(), {
            end: vi.fn(),
        });

        cloudinaryMock.uploader.upload_stream.mockImplementation(
            (_options: unknown, callback: UploadCallback) => {
                stream.end.mockImplementation(() => {
                    callback(new Error('Upload failed'));
                });

                return stream;
            },
        );

        await expect(service.uploadCatImage(imageBuffer))
            .rejects.toThrow(BadGatewayException);
    });

    it('should reject an upload without a result', async () => {
        const stream = Object.assign(new EventEmitter(), {
            end: vi.fn(),
        });

        cloudinaryMock.uploader.upload_stream.mockImplementation(
            (_options: unknown, callback: UploadCallback) => {
                stream.end.mockImplementation(() => {
                    callback(null);
                });

                return stream;
            },
        );

        await expect(service.uploadCatImage(imageBuffer))
            .rejects.toThrow(BadGatewayException);
    });

    it('should handle upload stream errors', async () => {
        const stream = Object.assign(new EventEmitter(), {
            end: vi.fn(),
        });

        stream.end.mockImplementation(() => {
            stream.emit('error', new Error('Stream failed'));
        });

        cloudinaryMock.uploader.upload_stream
            .mockReturnValue(stream);

        await expect(service.uploadCatImage(imageBuffer))
            .rejects.toThrow(BadGatewayException);
    });

    it('should handle unexpected SDK errors', async () => {
        cloudinaryMock.uploader.upload_stream.mockImplementation(
            () => {
                throw new Error('Unexpected SDK error');
            },
        );

        await expect(service.uploadCatImage(imageBuffer))
            .rejects.toThrow(BadGatewayException);
    });

    it.each([
        'ok',
        'not found',
    ])(
        'should accept deletion result %s',
        async (result) => {
            cloudinaryMock.uploader.destroy.mockResolvedValue({
                result,
            });

            await expect(service.deleteImage(uploadResult.public_id))
                .resolves.toBeUndefined();

            expect(cloudinaryMock.uploader.destroy)
                .toHaveBeenCalledExactlyOnceWith(
                    uploadResult.public_id,
                    {
                        resource_type: 'image',
                        invalidate: true,
                    },
                );
        },
    );

    it('should reject an unsuccessful deletion result', async () => {
        cloudinaryMock.uploader.destroy.mockResolvedValue({
            result: 'error',
        });

        await expect(service.deleteImage(uploadResult.public_id))
            .rejects.toThrow(BadGatewayException);
    });

    it('should handle deletion errors', async () => {
        cloudinaryMock.uploader.destroy.mockRejectedValue(
            new Error('Deletion failed'),
        );

        await expect(service.deleteImage(uploadResult.public_id))
            .rejects.toThrow(BadGatewayException);
    });
});