/*
  Warnings:

  - A unique constraint covering the columns `[title]` on the table `PodcastChannel` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "PodcastChannel_title_key" ON "PodcastChannel"("title");
