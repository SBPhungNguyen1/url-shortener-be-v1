# BonLink — URL Shortener Backend

A URL shortening REST API built with **NestJS 12**, **TypeScript**, and **PostgreSQL**.

BonLink converts long URLs into short, shareable links. It supports custom aliases, QR code generation, automatic link expiration, and HTTP redirects. Cloudflare Turnstile is used to verify requests before creating short links.

The project is designed as a lightweight backend service with a simple API and a PostgreSQL database.

## Highlights

- **URL Shortening** — Generate short links from long URLs.
- **Custom Aliases** — Allow users to provide their own short codes.
- **QR Code Generation** — Generate PNG QR codes for short links.
- **URL Redirection** — Redirect short links to their original destinations using HTTP `302`.
- **Automatic Expiration** — Links expire after a configurable period.
- **Scheduled Cleanup** — A configurable cron job deactivates expired links.
- **Bot Protection** — Verify link creation requests with Cloudflare Turnstile.
- **API Documentation** — Explore endpoints through Swagger UI.

## Tech Stack

| Category            | Technology                         |
| ------------------- | ---------------------------------- |
| Runtime             | Node.js                            |
| Framework           | NestJS 12                          |
| Language            | TypeScript                         |
| Database            | PostgreSQL                         |
| ORM                 | TypeORM                            |
| Configuration       | `@nestjs/config`                   |
| API Documentation   | Swagger / OpenAPI                  |
| Validation Metadata | class-validator, class-transformer |
| Bot Protection      | Cloudflare Turnstile               |
| QR Code             | qrcode                             |
| Scheduling          | @nestjs/schedule, cron             |
| Testing             | Vitest, Supertest                  |
| Code Quality        | oxlint, Prettier                   |
| Package Manager     | pnpm                               |
| Local Database      | Docker Compose                     |

## Architecture

The application follows the modular architecture provided by NestJS.

```text
src/
├── main.ts
├── app.module.ts
├── common/
│   ├── base/
│   ├── decorators/
│   ├── entities/
│   └── interceptors/
├── modules/
│   ├── urls/
│   │   ├── dto/
│   │   ├── entities/
│   │   ├── urls.controller.ts
│   │   ├── urls.service.ts
│   │   ├── urls.cron.ts
│   │   └── turnstile.service.ts
│   └── redirect/
│       ├── redirect.controller.ts
│       └── redirect.service.ts
└── utils/
    └── generate-short-code.ts

test/
└── app.e2e-spec.ts
```

### Main Modules

| Module     | Responsibility                                                      |
| ---------- | ------------------------------------------------------------------- |
| `urls`     | Create short URLs, retrieve URL information, and generate QR codes. |
| `redirect` | Resolve short codes and redirect users to their original URLs.      |
| `common`   | Shared entities, decorators, DTOs, and response interceptors.       |

### URL Creation Flow

1. The client sends a long URL, an optional custom alias, and a Turnstile token.
2. The backend verifies the token with Cloudflare Turnstile.
3. The backend generates a short code or uses the requested alias.
4. The URL is saved in PostgreSQL with an expiration date.
5. The API returns the short URL and QR code endpoint.

### Short Code Generation

Generated short codes contain 7 characters selected from a 62-character alphabet.

The implementation uses Node.js `crypto.randomBytes` with rejection sampling to avoid modulo bias.

## Prerequisites

Before running the project, make sure you have:

- [Node.js](https://nodejs.org/) — Node.js 24 was used during development.
- [pnpm](https://pnpm.io/) — pnpm 10.
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) — Required for the local PostgreSQL container.
- A PostgreSQL database.
- A Cloudflare Turnstile secret key — Required for creating short links.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/SBPhungNguyen1/url-shortener-be-v1.git

cd url-shortener-be-v1
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create your local environment file from the provided template:

**Windows PowerShell**

```powershell
Copy-Item .env.ex .env
```

**macOS / Linux**

```bash
cp .env.ex .env
```

Update the values in `.env`:

```dotenv
NODE_ENV=development
TZ=Asia/Ho_Chi_Minh
PORT=3001

CORS_ORIGINS=http://localhost:3000

DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5434/url-shortener-db-v1

BASE_URL=http://localhost:3001
EXPIRED_DAYS=60d

CLOUDFLARE_TURNSTILE_SECRET_KEY=YOUR_TURNSTILE_SECRET_KEY

ENABLE_CRON=false
CRON_EXPRESSION=0 0 * * *
```

See [Environment Variables](#environment-variables) for details.

### 4. Start PostgreSQL with Docker Compose

The repository includes a `docker-compose.yml` file for running a local PostgreSQL instance.

```bash
docker compose up -d
```

Check the container status:

```bash
docker compose ps
```

To stop the database:

```bash
docker compose down
```

To stop the database and remove its persisted data:

```bash
docker compose down -v
```

> **Database connection note:** The current application database configuration enables SSL for `DATABASE_URL`, while the bundled local PostgreSQL container does not provide SSL by default. Before using the Compose database, configure the application's PostgreSQL SSL option to be disabled in development. Do not disable SSL for a production database connection unless your deployment environment explicitly permits it.

### 5. Run the application

Start the NestJS development server:

```bash
pnpm dev
```

The API will be available at:

- API base URL: `http://localhost:3001/api`
- Swagger UI: `http://localhost:3001/api-docs`
- Short-link redirect: `http://localhost:3001/:code`

The default port is `3001`.

## Environment Variables

| Variable                          | Required              | Description                                                                                              |
| --------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`                        | Yes                   | Application environment. TypeORM schema synchronization is enabled only when the value is `development`. |
| `TZ`                              | Yes                   | Application, database session, and cron timezone.                                                        |
| `PORT`                            | No                    | HTTP server port. Defaults to `3001`.                                                                    |
| `CORS_ORIGINS`                    | No                    | Comma-separated list of allowed frontend origins. Defaults to `http://localhost:3000`.                   |
| `DATABASE_URL`                    | Yes                   | PostgreSQL connection string.                                                                            |
| `BASE_URL`                        | Yes                   | Public base URL used to construct short links and QR codes.                                              |
| `EXPIRED_DAYS`                    | Yes                   | Link lifetime, using a positive integer followed by `d`, for example `60d`.                              |
| `CLOUDFLARE_TURNSTILE_SECRET_KEY` | Yes for link creation | Cloudflare Turnstile secret key used for server-side verification.                                       |
| `ENABLE_CRON`                     | No                    | Set to `true` to enable scheduled expiration cleanup.                                                    |
| `CRON_EXPRESSION`                 | No                    | Cron expression for the cleanup schedule. Defaults to `0 0 * * *`.                                       |
| `OBSERVE_APP_KEY`                 | No                    | Application key for NestJS Observe.                                                                      |
| `OBSERVE_APP_SECRET`              | No                    | Application secret for NestJS Observe.                                                                   |

Docker Compose also reads the following database-related variables from `.env`:

- `CONTAINER_NAME`
- `DB_HOST`
- `DB_PORT`
- `DB_USERNAME`
- `DB_PASSWORD`
- `DB_DATABASE`

**Important:** Keep `.env` and all secret keys out of version control. Never expose the Turnstile secret key in frontend code or public repositories.

## API Reference

Swagger UI provides interactive API documentation:

```text
http://localhost:3001/api-docs
```

### Endpoints

| Method | Endpoint             | Description                             |
| ------ | -------------------- | --------------------------------------- |
| `POST` | `/api/urls`          | Create a short URL.                     |
| `GET`  | `/api/urls/:code`    | Retrieve information about a short URL. |
| `GET`  | `/api/urls/:code/qr` | Generate and return a QR code as PNG.   |
| `GET`  | `/:code`             | Redirect to the original URL.           |

### Create a Short URL

**Request**

```http
POST /api/urls
Content-Type: application/json
```

```json
{
  "url": "https://example.com/a/very/long/path",
  "alias": "my-link",
  "turnstileToken": "YOUR_TURNSTILE_TOKEN"
}
```

The `alias` field is optional. If omitted, the backend generates a random short code.

**Successful response**

```json
{
  "code": 201,
  "message": "Success",
  "data": {
    "shorten_url": "http://localhost:3001/my-link",
    "url": "https://example.com/a/very/long/path",
    "qr_image": "http://localhost:3001/api/urls/my-link/qr"
  }
}
```

### Retrieve a Short URL

```http
GET /api/urls/my-link
```

Returns the stored URL information.

### Generate a QR Code

```http
GET /api/urls/my-link/qr
```

Returns a `300 × 300` PNG image with high error correction.

### Redirect to the Original URL

```http
GET /my-link
```

Returns an HTTP `302 Found` redirect to the original destination.

### Common Error Responses

| Status                      | Description                               |
| --------------------------- | ----------------------------------------- |
| `403 Forbidden`             | Turnstile verification failed.            |
| `404 Not Found`             | Short URL does not exist or is inactive.  |
| `409 Conflict`              | Requested custom alias already exists.    |
| `410 Gone`                  | Short URL has expired.                    |
| `500 Internal Server Error` | An unexpected server-side error occurred. |

Successful API responses use a consistent `{ code, message, data }` response structure, except for redirect and QR code endpoints.

## Database

BonLink uses PostgreSQL with TypeORM.

The current implementation has one primary business entity:

### `UrlEntity`

| Column         | Description                           |
| -------------- | ------------------------------------- |
| `id`           | UUID primary key.                     |
| `original_url` | Original destination URL.             |
| `short_code`   | Generated short code or custom alias. |
| `expires_at`   | Expiration timestamp.                 |
| `is_active`    | Indicates whether the link is active. |
| `created_at`   | Record creation timestamp.            |
| `updated_at`   | Last update timestamp.                |
| `deleted_at`   | Nullable soft-delete timestamp.       |

**Schema management:** TypeORM synchronization is enabled in development. It is disabled in other environments. The repository does not currently include database migrations, so production deployments must provision the required schema separately.

## Available Scripts

| Command            | Description                                   |
| ------------------ | --------------------------------------------- |
| `pnpm dev`         | Start the development server with watch mode. |
| `pnpm start`       | Start the application without watch mode.     |
| `pnpm start:debug` | Start the application in debug mode.          |
| `pnpm build`       | Build the application into `dist/`.           |
| `pnpm start:prod`  | Run the compiled production application.      |
| `pnpm lint`        | Run oxlint.                                   |
| `pnpm format`      | Format source files with Prettier.            |
| `pnpm test`        | Run unit tests with Vitest.                   |
| `pnpm test:watch`  | Run tests in watch mode.                      |
| `pnpm test:cov`    | Run tests with coverage reporting.            |
| `pnpm test:e2e`    | Run end-to-end tests.                         |

## Deployment

BonLink can be deployed to a Node.js hosting platform with a reachable PostgreSQL database.

The following steps describe the general deployment process:

1. Create a PostgreSQL database and provision the required `urls` table.
2. Configure the production environment variables on your hosting platform.
3. Set `NODE_ENV=production`.
4. Set `DATABASE_URL` to your production PostgreSQL connection string.
5. Set `BASE_URL` to the public backend URL.
6. Set `CORS_ORIGINS` to the frontend's production origin.
7. Configure your Cloudflare Turnstile secret key.
8. Install dependencies and build the application.
9. Start the compiled application.

Typical build and start commands:

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm start:prod
```

### Production Considerations

- Ensure the PostgreSQL schema exists before starting the application because schema synchronization is disabled outside development.
- Enable the expiration cron job with `ENABLE_CRON=true` if automatic cleanup is required.
- Keep `BASE_URL` consistent with the public backend domain.
- Configure database SSL according to your hosting provider.
- Ensure runtime dependencies such as `qrcode` are installed in production. In the current project configuration, `qrcode` is listed under `devDependencies` even though it is imported by application code; move it to `dependencies` before using a production-only install.

## Testing

The project uses Vitest, `@nestjs/testing`, and Supertest.

Test files are located alongside the modules they cover, with an additional end-to-end test under `test/`.

Run unit tests:

```bash
pnpm test
```

Run end-to-end tests:

```bash
pnpm test:e2e
```

> **Current testing status:** The existing tests are still largely based on NestJS starter scaffolding. Some unit tests currently require additional dependency mocks, and the end-to-end test requires a configured database and environment variables. Automated coverage for the main URL-shortening flows is still a work in progress.

## Current Scope and Limitations

The current version focuses on the core URL-shortening workflow.

| Area                         | Current Status            |
| ---------------------------- | ------------------------- |
| URL creation and redirection | Implemented               |
| Custom aliases               | Implemented               |
| QR code generation           | Implemented               |
| Automatic expiration         | Implemented               |
| Scheduled cleanup            | Implemented, configurable |

## Related Repositories

| Repository                                                                | Description             |
| ------------------------------------------------------------------------- | ----------------------- |
| [BonLink Frontend](https://github.com/SBPhungNguyen1/url-shortener-fe-v1) | Next.js web application |
| [BonLink Backend](https://github.com/SBPhungNguyen1/url-shortener-be-v1)  | NestJS REST API         |

## License

This project is currently marked as `UNLICENSED` in `package.json` and does not include a license file.

## Made with Passion

_Built with curiosity, shaped by code, and made to connect_
