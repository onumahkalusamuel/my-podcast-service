export enum StorageServiceEnum {
  FILESYSTEM = 'filesystem',
  S3 = 's3',
  GCP = 'gcp',
}

export interface StorageService {
  identifier: StorageServiceEnum;

  getPresignedUploadUrl(objectName: string, prefix?: string): Promise<string>;
  getPresignedDownloadUrl(objectName: string, prefix?: string): Promise<string>;
  upload(objectName: string, buffer: Buffer, contentType?: string): Promise<void>;
  uploadFromLocalPath(localPath: string, objectName: string, contentType?: string): Promise<void>; // new
  delete(objectName: string): Promise<void>;
  getUploadPath(): string;

  /** Returns a local file path (filesystem) or a presigned URL (S3/GCP) suitable for ffmpeg input */
  getFfmpegInput(objectName: string): Promise<string>;
}
