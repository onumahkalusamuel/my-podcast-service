import { Injectable } from '@nestjs/common';
import { StorageService, StorageServiceEnum } from '../storage.interface';
import * as Minio from 'minio';
import * as fs from 'node:fs';

@Injectable()
export class S3StorageService implements StorageService {
  identifier = StorageServiceEnum.S3;

  private readonly bucket = process.env.S3_BUCKET || 'lykluk-podcast';

  private readonly client = new Minio.Client({
    endPoint: process.env.S3_ENDPOINT || '',
    port: parseInt(process.env.S3_PORT ?? '443'),
    useSSL: process.env.S3_SSL === 'true',
    accessKey: process.env.S3_ACCESS_KEY,
    secretKey: process.env.S3_SECRET_KEY,
  });

  async getPresignedUploadUrl(objectName: string, prefix?: string): Promise<string> {
    const fileName = prefix ? `${prefix}/${objectName}` : objectName;
    return this.client.presignedPutObject(this.bucket, fileName, 60 * 60);
  }

  async getPresignedDownloadUrl(objectName: string, prefix?: string): Promise<string> {
    const fileName = prefix ? `${prefix}/${objectName}` : objectName;
    return this.client.presignedGetObject(this.bucket, fileName);
  }

  async upload(objectName: string, buffer: Buffer, contentType?: string): Promise<void> {
    await this.client.putObject(this.bucket, objectName, buffer, buffer.length, {
      'Content-Type': contentType,
    });
  }

  async delete(objectName: string): Promise<void> {
    await this.client.removeObject(this.bucket, objectName);
  }

  getUploadPath(): string {
    return '';
  }

  async getFfmpegInput(objectName: string): Promise<string> {
    return this.getPresignedDownloadUrl(objectName);
  }

  async uploadFromLocalPath(
    localPath: string,
    objectName: string,
    contentType?: string,
  ): Promise<void> {
    const stream = fs.createReadStream(localPath);
    const stat = fs.statSync(localPath);
    await this.client.putObject(this.bucket, objectName, stream, stat.size, {
      'Content-Type': contentType,
    });
  }
}
