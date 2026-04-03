import { Module, Provider } from '@nestjs/common';
import { TranscodeService } from './transcode.service';
import { TranscodeProcessor } from './transcode.processor';
import { PrismaModule } from '../prisma/prisma.module';
import { StorageModule } from '../storage/storage.module';

const providers: Provider[] = [TranscodeService];

if (process.env.PROCESS_JOBS === 'true') {
  providers.push(TranscodeProcessor);
}

@Module({
  imports: [PrismaModule, StorageModule],
  providers: providers,
  exports: [TranscodeService],
})
export class TranscodeModule {}
