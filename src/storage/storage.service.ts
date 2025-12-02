import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import {
  S3Client,
  PutObjectCommand,
  HeadBucketCommand,
  CreateBucketCommand,
  PutBucketPolicyCommand,
} from '@aws-sdk/client-s3';

@Injectable()
export class StorageService implements OnModuleInit {
  private client: S3Client;
  private bucket: string;
  private logger = new Logger(StorageService.name);

  constructor() {
    const endpoint = process.env.MINIO_ENDPOINT ?? 'localhost';
    const port = process.env.MINIO_PORT ?? '9000';
    const region = process.env.MINIO_REGION ?? 'us-east-1';
    const accessKeyId = process.env.MINIO_ROOT_USER ?? 'minioadmin';
    const secretAccessKey = process.env.MINIO_ROOT_PASSWORD ?? 'minioadmin';
    this.bucket = process.env.MINIO_BUCKET ?? 'images';

    this.client = new S3Client({
      region,
      endpoint: `http://${endpoint}:${port}`,
      credentials: { accessKeyId, secretAccessKey },
      forcePathStyle: true,
    });
  }

  async onModuleInit() {
    await this.ensureBucket();
    await this.setBucketPublicPolicy();
  }

  private async ensureBucket() {
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
      this.logger.log(`Bucket '${this.bucket}' already exists`);
    } catch (error) {
      if (
        error.name === 'NoSuchBucket' ||
        error.$metadata?.httpStatusCode === 404
      ) {
        try {
          await this.client.send(
            new CreateBucketCommand({ Bucket: this.bucket }),
          );
          this.logger.log(`Created bucket '${this.bucket}'`);
        } catch (createError) {
          this.logger.error(
            `Failed to create bucket '${this.bucket}':`,
            createError,
          );
        }
      } else {
        this.logger.error(`Error checking bucket:`, error);
      }
    }
  }

  private async setBucketPublicPolicy() {
    const policy = {
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Principal: '*',
          Action: ['s3:GetObject'],
          Resource: `arn:aws:s3:::${this.bucket}/*`,
        },
      ],
    };

    try {
      await this.client.send(
        new PutBucketPolicyCommand({
          Bucket: this.bucket,
          Policy: JSON.stringify(policy),
        }),
      );
      this.logger.log(`Set public read policy on bucket '${this.bucket}'`);
    } catch (error) {
      this.logger.error(
        `Failed to set public policy on bucket '${this.bucket}':`,
        error,
      );
    }
  }

  async uploadBuffer(key: string, buffer: Buffer, contentType: string) {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        ACL: 'public-read',
      }),
    );
    this.logger.log(`Uploaded ${key} to bucket ${this.bucket}`);
  }

  getPublicUrl(key: string) {
    const endpoint = process.env.MINIO_ENDPOINT ?? 'localhost';
    const port = process.env.MINIO_PORT ?? '9000';
    return `http://${endpoint}:${port}/${this.bucket}/${key}`;
  }
}
