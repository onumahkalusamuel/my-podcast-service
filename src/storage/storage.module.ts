import { Module } from '@nestjs/common';
import { StorageController } from './storage.controller';

import { S3StorageService } from './services/s3.storage';
import { FileSystemStorageService } from './services/filesystem.storage';
import { GCPStorageService } from './services/gcp.storage';

@Module({
  controllers: [StorageController],
  providers: [
    {
      provide: 'StorageService',
      useFactory: () => {
        const provider = process.env.STORAGE_PROVIDER;

        if (provider === 's3') return new S3StorageService();

        if (provider === 'gcp') return new GCPStorageService();

        return new FileSystemStorageService();
      },
    },
  ],
  exports: ['StorageService'],
})
export class StorageModule {}
