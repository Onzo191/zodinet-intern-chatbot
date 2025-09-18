import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { AwsS3Service } from './aws.service';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';

@ApiTags('S3')
@Controller('s3')
export class AwsS3Controller {
  constructor(private readonly awsS3Service: AwsS3Service) {}

  @Get('preview')
  @ApiOperation({ summary: 'Get presigned URL for previewing a file in S3' })
  @ApiQuery({
    name: 'key',
    type: String,
    description: 'S3 object key',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Presigned URL returned',
    schema: { example: { url: 'https://...' } },
  })
  async previewFile(@Query('key') key: string) {
    const url = await this.awsS3Service.getPresignedUrl(key);
    return { url };
  }

  @Post('upload-images')
  @ApiOperation({ summary: 'Upload one or more images to S3' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Image files to upload',
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Images uploaded successfully',
    schema: {
      example: {
        success: true,
        data: [
          {
            filename: 'image1.jpg',
            key: 'uploads/1693228800000-image1.jpg',
            url: 'https://bucket.s3.region.amazonaws.com/...',
          },
        ],
      },
    },
  })
  @UseInterceptors(FilesInterceptor('files', 10)) // Max 10 files
  async uploadImages(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    // Validate file types
    const allowedMimeTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
    ];
    const invalidFiles = files.filter(
      (file) => !allowedMimeTypes.includes(file.mimetype),
    );

    if (invalidFiles.length > 0) {
      throw new BadRequestException(
        'Only image files (JPEG, PNG, GIF, WebP) are allowed',
      );
    }

    // Validate file sizes (max 5MB per file)
    const maxSize = 5 * 1024 * 1024; // 5MB
    const oversizedFiles = files.filter((file) => file.size > maxSize);

    if (oversizedFiles.length > 0) {
      throw new BadRequestException('File size must be less than 5MB');
    }

    const uploadResults: Array<{
      filename: string;
      key: string;
      url: string;
      size: number;
      contentType: string;
    }> = [];

    for (const file of files) {
      // Generate unique key with timestamp
      const timestamp = Date.now();
      const fileExtension = file.originalname.split('.').pop();
      const key = `uploads/${timestamp}-${file.originalname}`;

      try {
        const url = await this.awsS3Service.uploadFilePresignMax(
          file.buffer,
          key,
          file.mimetype,
        );

        uploadResults.push({
          filename: file.originalname,
          key: key,
          url: url,
          size: file.size,
          contentType: file.mimetype,
        });
      } catch (error) {
        throw new BadRequestException(
          `Failed to upload ${file.originalname}: ${error.message}`,
        );
      }
    }

    return uploadResults;
  }

  @Delete('delete')
  @ApiOperation({ summary: 'Delete a file from S3' })
  @ApiQuery({
    name: 'bucket',
    type: String,
    description: 'S3 bucket name',
    required: true,
  })
  @ApiQuery({
    name: 'key',
    type: String,
    description: 'S3 object key',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'File deleted successfully',
    schema: {
      example: {
        success: true,
        message: 'File deleted successfully',
        bucket: 'my-bucket',
        key: 'uploads/image.jpg',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - missing parameters or deletion failed',
  })
  async deleteFile(@Query('key') key: string) {
    if (!key) {
      throw new BadRequestException('Key parameters are required');
    }

    try {
      // Optional: Check if object exists before attempting deletion
      await this.awsS3Service.ensureObjectExists(key);

      await this.awsS3Service.deleteObject(key);

      return {
        success: true,
        message: 'File deleted successfully',
        key,
      };
    } catch (error) {
      throw new BadRequestException(`Failed to delete file: ${error.message}`);
    }
  }
}
