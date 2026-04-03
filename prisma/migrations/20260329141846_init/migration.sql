-- CreateEnum
CREATE TYPE "CategoryType" AS ENUM ('PRIMARY', 'SECONDARY');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "email_verified_at" TIMESTAMP(3),
    "phone_verified_at" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "username" TEXT NOT NULL,
    "profileId" INTEGER NOT NULL,
    "publicKey" TEXT NOT NULL,
    "s3Root" TEXT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app_entities" (
    "id" SERIAL NOT NULL,
    "app_token" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "app_entities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Profile" (
    "id" SERIAL NOT NULL,
    "avatar" TEXT,
    "name" TEXT NOT NULL,
    "dob" DATE,
    "bio" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PodcastCategory" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "parentId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PodcastCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PodcastChannel" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "coverImage" TEXT,
    "ownerId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PodcastChannel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PodcastCategoryMap" (
    "id" SERIAL NOT NULL,
    "podcastId" INTEGER NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "type" "CategoryType" NOT NULL,

    CONSTRAINT "PodcastCategoryMap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PodcastEpisode" (
    "id" SERIAL NOT NULL,
    "uuid" TEXT NOT NULL,
    "podcastId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "audioPath" TEXT,
    "hlsPath" TEXT,
    "duration" INTEGER,
    "season" INTEGER,
    "episodeNo" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PodcastEpisode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EpisodePlayback" (
    "id" SERIAL NOT NULL,
    "episodeId" INTEGER NOT NULL,
    "userId" INTEGER,
    "position" INTEGER NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "podcastEpisodeId" INTEGER,

    CONSTRAINT "EpisodePlayback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EpisodeLike" (
    "id" SERIAL NOT NULL,
    "episodeId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "podcastEpisodeId" INTEGER,

    CONSTRAINT "EpisodeLike_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PodcastFollow" (
    "id" SERIAL NOT NULL,
    "podcastId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "podcastChannelId" INTEGER,

    CONSTRAINT "PodcastFollow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EpisodeComment" (
    "id" SERIAL NOT NULL,
    "episodeId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "podcastEpisodeId" INTEGER,

    CONSTRAINT "EpisodeComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContentReport" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "podcastId" INTEGER,
    "episodeId" INTEGER,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContentReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_id_key" ON "users"("id");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_key" ON "users"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_profileId_key" ON "users"("profileId");

-- CreateIndex
CREATE UNIQUE INDEX "users_publicKey_key" ON "users"("publicKey");

-- CreateIndex
CREATE UNIQUE INDEX "users_s3Root_key" ON "users"("s3Root");

-- CreateIndex
CREATE UNIQUE INDEX "app_entities_id_key" ON "app_entities"("id");

-- CreateIndex
CREATE UNIQUE INDEX "app_entities_app_token_key" ON "app_entities"("app_token");

-- CreateIndex
CREATE UNIQUE INDEX "app_entities_app_token_userId_key" ON "app_entities"("app_token", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "PodcastCategory_slug_key" ON "PodcastCategory"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "PodcastChannel_uuid_key" ON "PodcastChannel"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "PodcastEpisode_uuid_key" ON "PodcastEpisode"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "EpisodeLike_episodeId_userId_key" ON "EpisodeLike"("episodeId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "PodcastFollow_podcastId_userId_key" ON "PodcastFollow"("podcastId", "userId");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app_entities" ADD CONSTRAINT "app_entities_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PodcastCategory" ADD CONSTRAINT "PodcastCategory_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "PodcastCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PodcastChannel" ADD CONSTRAINT "PodcastChannel_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PodcastCategoryMap" ADD CONSTRAINT "PodcastCategoryMap_podcastId_fkey" FOREIGN KEY ("podcastId") REFERENCES "PodcastChannel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PodcastCategoryMap" ADD CONSTRAINT "PodcastCategoryMap_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "PodcastCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PodcastEpisode" ADD CONSTRAINT "PodcastEpisode_podcastId_fkey" FOREIGN KEY ("podcastId") REFERENCES "PodcastChannel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EpisodePlayback" ADD CONSTRAINT "EpisodePlayback_podcastEpisodeId_fkey" FOREIGN KEY ("podcastEpisodeId") REFERENCES "PodcastEpisode"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EpisodeLike" ADD CONSTRAINT "EpisodeLike_podcastEpisodeId_fkey" FOREIGN KEY ("podcastEpisodeId") REFERENCES "PodcastEpisode"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PodcastFollow" ADD CONSTRAINT "PodcastFollow_podcastChannelId_fkey" FOREIGN KEY ("podcastChannelId") REFERENCES "PodcastChannel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EpisodeComment" ADD CONSTRAINT "EpisodeComment_podcastEpisodeId_fkey" FOREIGN KEY ("podcastEpisodeId") REFERENCES "PodcastEpisode"("id") ON DELETE SET NULL ON UPDATE CASCADE;
