import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import {
  S3,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class AwsS3Service {
  constructor(@Inject('AWS_S3') private readonly s3: S3) {}

  async getPresignedUrl(key: string, expiresIn = 604800) {
    const bucket = process.env.AWS_S3_BUCKET_NAME!;

    try {
      await this.ensureObjectExists(key);
    } catch (error) {
      throw new BadRequestException('Object not exist');
    }
    const command = new GetObjectCommand({ Bucket: bucket, Key: key });
    return await getSignedUrl(this.s3, command, { expiresIn });
  }

  async ensureObjectExists(key: string): Promise<void> {
    const bucket = process.env.AWS_S3_BUCKET_NAME!;
    try {
      await this.s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    } catch (err: any) {
      if (err.name === 'NotFound' || err.$metadata?.httpStatusCode === 404) {
        throw new Error(`S3 object not found: ${bucket}/${key}`);
      }
      throw err;
    }
  }
  async deleteObject(key: string): Promise<void> {
    const bucket = process.env.AWS_S3_BUCKET_NAME!;
    try {
      await this.s3.send(
        new DeleteObjectCommand({
          Bucket: bucket,
          Key: key,
        }),
      );
    } catch (err: any) {
      throw new Error(
        `Failed to delete S3 object: ${bucket}/${key} - ${err.message}`,
      );
    }
  }

  async uploadFilePresignMax(
    buffer: Buffer,
    key: string,
    contentType: string,
  ): Promise<string> {
    const bucket = process.env.AWS_S3_BUCKET_NAME!;

    await this.s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        ACL: 'private',
      }),
    );
    return this.getPresignedUrl(key, 604800);
  }

  async uploadBuffer(
    buffer: Buffer,
    key: string,
    contentType: string,
  ): Promise<void> {
    const bucket = process.env.AWS_S3_BUCKET_NAME!;

    await this.s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        ACL: 'private',
      }),
    );
  }
}
