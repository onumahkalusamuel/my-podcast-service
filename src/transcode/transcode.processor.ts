import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { TranscodeService } from './transcode.service';

@Processor('podcast-transcode')
export class TranscodeProcessor extends WorkerHost {
  constructor(private transcode: TranscodeService) {
    super();
  }

  async process(job: Job) {
    const { episodeId } = job.data;

    await this.transcode.convertToHLS(episodeId);
  }
}
