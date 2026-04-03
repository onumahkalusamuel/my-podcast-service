import { Injectable } from '@nestjs/common';
import { Storage } from '@google-cloud/storage';
import { StorageService, StorageServiceEnum } from '../storage.interface';
import * as fs from 'node:fs';

@Injectable()
export class GCPStorageService implements StorageService {
  identifier = StorageServiceEnum.GCP;

  private storage = new Storage({
    keyFilename: process.env.GCP_KEY_FILE,
  });

  private bucket = this.storage.bucket(process.env.GCP_BUCKET || 'lykluk-podcast');

  async getPresignedUploadUrl(objectName: string, prefix?: string): Promise<string> {
    const fileName = prefix ? `${prefix}/${objectName}` : objectName;
    const [url] = await this.bucket.file(fileName).getSignedUrl({
      version: 'v4',
      action: 'write',
      expires: Date.now() + 60 * 60 * 1000,
    });

    return url;
  }

  async getPresignedDownloadUrl(objectName: string, prefix?: string): Promise<string> {
    const fileName = prefix ? `${prefix}/${objectName}` : objectName;
    const [url] = await this.bucket.file(fileName).getSignedUrl({
      version: 'v4',
      action: 'read',
      expires: Date.now() + 60 * 60 * 1000,
    });

    return url;
  }

  async upload(objectName: string, buffer: Buffer, contentType?: string): Promise<void> {
    const file = this.bucket.file(objectName);

    await file.save(buffer, {
      contentType,
    });
  }

  async delete(objectName: string): Promise<void> {
    await this.bucket.file(objectName).delete();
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
    await this.bucket.file(objectName).save(fs.createReadStream(localPath), { contentType });
  }
}
