import { Injectable } from '@nestjs/common';
import { StorageService, StorageServiceEnum } from '../storage.interface';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class FileSystemStorageService implements StorageService {
  identifier = StorageServiceEnum.FILESYSTEM;

  private readonly uploadPath = process.env.UPLOAD_DIR || '';
  private readonly baseUrl = `${process.env.APP_URL}/podcast`;

  constructor() {
    if (!fs.existsSync(this.uploadPath)) {
      fs.mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  async getPresignedUploadUrl(objectName: string, prefix?: string): Promise<string> {
    const fileName = prefix ? `${prefix}/${objectName}` : objectName;
    return `${this.baseUrl}/storage/upload/${fileName}`;
  }

  async getPresignedDownloadUrl(objectName: string, prefix?: string): Promise<string> {
    const fileName = prefix ? `${prefix}/${objectName}` : objectName;
    return `${this.baseUrl}/storage/download/${fileName}`;
  }

  async upload(objectName: string, buffer: Buffer, prefix?: string): Promise<void> {
    const fileName = prefix ? `${prefix}/${objectName}` : objectName;
    const filePath = path.join(this.uploadPath, fileName);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, buffer);
  }

  async delete(objectName: string): Promise<void> {
    const filePath = path.join(this.uploadPath, objectName);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  getUploadPath(): string {
    return this.uploadPath;
  }

  async getFfmpegInput(objectName: string): Promise<string> {
    // ffmpeg can read the file directly from disk
    return path.join(this.uploadPath, objectName);
  }

  async uploadFromLocalPath(localPath: string, objectName: string): Promise<void> {
    const dest = path.join(this.uploadPath, objectName);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(localPath, dest);
  }
}
