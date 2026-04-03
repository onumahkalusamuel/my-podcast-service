import { Injectable, Inject, Logger } from '@nestjs/common';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.interface';

ffmpeg.setFfmpegPath(ffmpegPath as string);

@Injectable()
export class TranscodeService {
  private readonly logger = new Logger(TranscodeService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject('StorageService') private readonly storage: StorageService,
  ) {}

  async convertToHLS(episodeUUID: string): Promise<void> {
    const episode = await this.prisma.podcastEpisode.findFirst({
      where: { uuid: episodeUUID },
      include: { podcast: { include: { owner: true } } },
    });

    if (!episode) throw new Error(`Episode not found: ${episodeUUID}`);
    if (!episode.audioPath) throw new Error(`Episode ${episodeUUID} has no audioPath`);

    const s3Root = episode.podcast.owner.s3Root;
    const remoteHLSDir = `${s3Root}/${episodeUUID}`;

    // Get the right input for ffmpeg — local path or presigned URL depending on driver
    const ffmpegInput = await this.storage.getFfmpegInput(episode.audioPath);

    // Always transcode to a local temp dir first, then upload
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `hls-${episodeUUID}-`));

    try {
      this.logger.log(`Transcoding ${episodeUUID} | input: ${ffmpegInput}`);
      const durationSeconds = await this.transcodeToTempDir(ffmpegInput, tempDir);

      this.logger.log(`Uploading HLS segments for ${episodeUUID} to ${remoteHLSDir}/`);
      const playlistUrl = await this.uploadHLSSegments(tempDir, remoteHLSDir);

      await this.prisma.podcastEpisode.update({
        where: { uuid: episodeUUID },
        data: { hlsPath: `${remoteHLSDir}/index.m3u8`, duration: durationSeconds },
      });

      this.logger.log(`Done. HLS playlist: ${playlistUrl}`);
    } catch (err) {
      this.logger.error(`Transcoding failed for episode ${episodeUUID}`, err);
      throw err;
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  }

  private transcodeToTempDir(input: string, tempDir: string): Promise<number> {
    return new Promise((resolve, reject) => {
      let durationSeconds = 0;

      const playlistPath = path.join(tempDir, 'index.m3u8');
      const segmentPattern = path.join(tempDir, 'segment_%03d.ts');

      ffmpeg(input)
        .outputOptions([
          '-map 0:a:0',
          '-c:a copy',
          '-reset_timestamps 1',
          '-start_number 0',
          '-hls_time 10',
          '-hls_list_size 0',
          '-hls_playlist_type vod',
          '-hls_flags independent_segments',
          `-hls_segment_filename ${segmentPattern}`,
          '-f hls',
        ])
        .output(playlistPath)
        .on('codecData', (data) => {
          durationSeconds = this.parseHHMMSS(data.duration);
        })
        .on('start', (cmd) => this.logger.debug(`ffmpeg: ${cmd}`))
        .on('stderr', (line) => this.logger.debug(line))
        .on('end', () => resolve(durationSeconds))
        .on('error', reject)
        .run();
    });
  }

  private parseHHMMSS(duration: string): number {
    const parts = duration.split(':').map(parseFloat);
    return parts[0] * 3600 + parts[1] * 60 + Math.floor(parts[2]);
  }

  private async uploadHLSSegments(localDir: string, remoteDir: string): Promise<string> {
    const files = fs.readdirSync(localDir);

    // Upload all .ts segments and the .m3u8 playlist in parallel
    await Promise.all(
      files.map((file) => {
        const localPath = path.join(localDir, file);
        const remotePath = `${remoteDir}/${file}`;
        const contentType = file.endsWith('.m3u8') ? 'application/vnd.apple.mpegurl' : 'video/mp2t';

        return this.storage.uploadFromLocalPath(localPath, remotePath, contentType);
      }),
    );

    // Return a playable URL to the playlist
    return this.storage.getPresignedDownloadUrl(`${remoteDir}/index.m3u8`);
  }
}
