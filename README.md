# 🧩 Lykluk Podcast Service

This is the **Podcast & Media Management Service** for Lykluk applications, built with **NestJS** and **Prisma ORM**. It handles podcast channels, episodes, audio transcoding (HLS/DASH), storage, and analytics.

---

## 🚀 Features

- ✅ **NestJS v11** — Modern, scalable Node.js framework.
- 🧠 **Prisma ORM** — Type-safe database access for PostgreSQL.
- 🔐 **JWT Authentication** — Includes prebuilt `AtStrategy` guard for secure access.
- 🎧 **Media Management** — Modules for channels, episodes, and discovery.
- 🔄 **Transcoding** — Built-in transcode processor using BullMQ and FFmpeg.
- 📦 **Flexible Storage** — Support for Local Filesystem, Google Cloud Storage, and AWS S3/Minio.
- 📊 **Engagement & Analytics** — Track listens, comments, and channel performance.

---

## 🐳 Docker Quick Test

If you want to test the service immediately with all its dependencies (PostgreSQL, Redis, Worker), follow these steps:

1.  **Clone the repository.**
2.  **Setup Environment:** Create a `.env.docker` file from the example:
    ```bash
    cp .env.docker.example .env.docker
    ```
3.  **Run with Docker Compose:**
    ```bash
    docker-compose up --build
    ```

The system is self-contained. Once running, the server will be available at `http://localhost:8000`. It will automatically run Prisma migrations and expose all endpoints.

---

## ⚙️ Development Setup

### 1️⃣ Manual Installation

```bash
# Install dependencies
npm install

# Setup local PostgreSQL/Redis or use the ones in docker-compose

# Copy environment variables
cp .env.example .env

# Run Prisma migrations
npm run prisma:migrate

# Start the application (API server)
npm run start:dev

# Start the worker (background jobs)
npm run start:dev:worker
```

### 2️⃣ Project Structure

- `src/podcast/` — Core podcast logic (Channels, Episodes, Discovery).
- `src/transcode/` — FFmpeg-based audio transcoding.
- `src/storage/` — Abstraction layer for multiple storage providers.
- `src/auth/` — JWT-based authentication strategies.
- `src/worker.ts` — Entry point for the background job processor.

---

## 🛠 Scripts

- `npm run build` — Build the project.
- `npm run start:dev` — Start server in watch mode.
- `npm run start:dev:worker` — Start worker in watch mode.
- `npm run test` — Run unit and integration tests.
- `npm run generate:spec` — Generate Swagger/OpenAPI documentation.
- `npm run prisma:generate` — Update Prisma client.
- `npm run prisma:migrate` — Run database migrations.
