import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService, StorageServiceEnum } from '../storage/storage.interface';

type FileResult = { type: 'file'; path: string };
type RedirectResult = { type: 'redirect'; url: string };
type ResolveResult = FileResult | RedirectResult;

@Injectable()
export class StreamService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('StorageService') private readonly storage: StorageService,
  ) {}

  async resolvePlaylist(episodeUUID: string): Promise<ResolveResult> {
    const episode = await this.prisma.podcastEpisode.findFirst({
      where: { uuid: episodeUUID },
      select: { hlsPath: true },
    });

    if (!episode?.hlsPath) {
      throw new NotFoundException('HLS playlist not found for this episode');
    }

    return this.resolveObjectKey(episode.hlsPath);
  }

  async resolveSegment(episodeUUID: string, segmentFile: string): Promise<ResolveResult> {
    const episode = await this.prisma.podcastEpisode.findFirst({
      where: { uuid: episodeUUID },
      select: { hlsPath: true },
    });

    if (!episode?.hlsPath) {
      throw new NotFoundException('Episode not found');
    }

    const dir = episode.hlsPath.substring(0, episode.hlsPath.lastIndexOf('/'));
    const segmentKey = `${dir}/${segmentFile}`;

    return this.resolveObjectKey(segmentKey);
  }

  private async resolveObjectKey(objectKey: string): Promise<ResolveResult> {
    if (this.storage.identifier === StorageServiceEnum.FILESYSTEM) {
      const localPath = path.join(this.storage.getUploadPath(), objectKey);

      if (!fs.existsSync(localPath)) {
        throw new NotFoundException(`File not found: ${objectKey}`);
      }

      return { type: 'file', path: localPath };
    }

    const url = await this.storage.getPresignedDownloadUrl(objectKey);
    return { type: 'redirect', url };
  }
}
