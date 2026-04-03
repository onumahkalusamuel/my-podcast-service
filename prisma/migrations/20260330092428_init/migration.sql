/*
  Warnings:

  - You are about to drop the column `podcastEpisodeId` on the `EpisodeComment` table. All the data in the column will be lost.
  - You are about to drop the column `podcastEpisodeId` on the `EpisodeLike` table. All the data in the column will be lost.
  - You are about to drop the column `podcastEpisodeId` on the `EpisodePlayback` table. All the data in the column will be lost.
  - You are about to drop the column `podcastChannelId` on the `PodcastFollow` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[episodeId,userId]` on the table `EpisodePlayback` will be added. If there are existing duplicate values, this will fail.
  - Made the column `userId` on table `EpisodePlayback` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "public"."EpisodeComment" DROP CONSTRAINT "EpisodeComment_podcastEpisodeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."EpisodeLike" DROP CONSTRAINT "EpisodeLike_podcastEpisodeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."EpisodePlayback" DROP CONSTRAINT "EpisodePlayback_podcastEpisodeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."PodcastFollow" DROP CONSTRAINT "PodcastFollow_podcastChannelId_fkey";

-- DropIndex
DROP INDEX "public"."app_entities_id_key";

-- DropIndex
DROP INDEX "public"."users_id_key";

-- AlterTable
ALTER TABLE "EpisodeComment" DROP COLUMN "podcastEpisodeId",
ADD COLUMN     "parentId" INTEGER;

-- AlterTable
ALTER TABLE "EpisodeLike" DROP COLUMN "podcastEpisodeId";

-- AlterTable
ALTER TABLE "EpisodePlayback" DROP COLUMN "podcastEpisodeId",
ALTER COLUMN "userId" SET NOT NULL;

-- AlterTable
ALTER TABLE "PodcastFollow" DROP COLUMN "podcastChannelId";

-- CreateTable
CREATE TABLE "EpisodeCommentLike" (
    "id" SERIAL NOT NULL,
    "commentId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EpisodeCommentLike_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EpisodeDownload" (
    "id" SERIAL NOT NULL,
    "episodeId" INTEGER NOT NULL,
    "userId" INTEGER,
    "deviceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EpisodeDownload_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EpisodeBookmark" (
    "id" SERIAL NOT NULL,
    "episodeId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EpisodeBookmark_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "EpisodeCommentLike_commentId_userId_key" ON "EpisodeCommentLike"("commentId", "userId");

-- CreateIndex
CREATE INDEX "EpisodeDownload_episodeId_idx" ON "EpisodeDownload"("episodeId");

-- CreateIndex
CREATE UNIQUE INDEX "EpisodeBookmark_episodeId_userId_key" ON "EpisodeBookmark"("episodeId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "EpisodePlayback_episodeId_userId_key" ON "EpisodePlayback"("episodeId", "userId");

-- AddForeignKey
ALTER TABLE "EpisodePlayback" ADD CONSTRAINT "EpisodePlayback_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "PodcastEpisode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EpisodeLike" ADD CONSTRAINT "EpisodeLike_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "PodcastEpisode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PodcastFollow" ADD CONSTRAINT "PodcastFollow_podcastId_fkey" FOREIGN KEY ("podcastId") REFERENCES "PodcastChannel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EpisodeComment" ADD CONSTRAINT "EpisodeComment_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "PodcastEpisode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EpisodeComment" ADD CONSTRAINT "EpisodeComment_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "EpisodeComment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EpisodeCommentLike" ADD CONSTRAINT "EpisodeCommentLike_commentId_fkey" FOREIGN KEY ("commentId") REFERENCES "EpisodeComment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EpisodeDownload" ADD CONSTRAINT "EpisodeDownload_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "PodcastEpisode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EpisodeBookmark" ADD CONSTRAINT "EpisodeBookmark_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "PodcastEpisode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
