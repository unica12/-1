# Telegram AI Assistant (Lead Qualification)

Production-grade AI-powered Telegram assistant that qualifies leads, collects contact data, and alerts managers about hot prospects.

## Architecture Overview

This project follows clean architecture principles with clear separation of concerns:

- **bot/**: Telegram bot wiring and message handling
- **ai/**: OpenAI integration, intent scoring, data extraction
- **leads/**: Lead capture flow (handled via services for clarity)
- **database/**: Prisma client bootstrap
- **services/**: Business services (redis, rate limiting, notifications, HTTP health)
- **config/**: Environment configuration and validation
- **middlewares/**: Cross-cutting middleware (rate limiting, error handling)
- **utils/**: Formatting and logging
- **types/**: Shared type definitions (reserved for future extensions)

### Why Redis?
Redis is used for **rate limiting** to protect the bot and external APIs from abusive traffic. It provides fast, distributed counters and TTLs that scale horizontally.

### Clean Architecture Notes
- The bot layer only orchestrates request flow.
- Services encapsulate business logic and I/O boundaries.
- AI module centralizes OpenAI interactions and guardrails.
- Configuration is strictly validated via Zod.

## Stack Decisions
- **Node.js (LTS)** + **TypeScript**: modern, safe runtime for production bots.
- **Telegraf**: battle-tested Telegram framework with middleware support.
- **OpenAI API**: intent scoring and response generation.
- **PostgreSQL + Prisma**: transactional persistence and migrations.
- **Redis**: rate limiting for security and platform protection.
- **Docker**: ready for Railway / Render / Fly.io.

## Local Development

### 1) Install dependencies
```bash
npm install
```

### 2) Configure environment
```bash
cp .env.example .env
```

Edit `.env` with your tokens and connection strings.

### 3) Generate Prisma client
```bash
npm run prisma:generate
```

### 4) Run migrations
```bash
npx prisma migrate dev --name init
```

### 5) Start the bot
```bash
npm run dev
```

The health endpoint is available at `http://localhost:3000/health`.

## Docker (Local)

```bash
docker compose up --build
```

After containers are running, run migrations (first time only):

```bash
docker compose exec app npx prisma migrate deploy
```

## Deployment Notes (Railway / Render / Fly.io)

- Set environment variables from `.env.example`.
- Use `npm run prisma:migrate` during release or as a post-deploy step.
- Ensure a persistent Postgres instance and Redis instance are configured.
- Expose `PORT` for the health check endpoint.

## Operational Tips

- Update `SYSTEM_PROMPT` for tone and business context.
- Adjust `LEAD_SCORE_THRESHOLD` for stricter or looser qualification.
- Tune `MAX_MESSAGE_LENGTH` to guard against excessively long prompts.
- Monitor logs with your platform (structured JSON via Pino).

## Folder Tree

```
src/
 ├── ai/
 ├── bot/
 ├── config/
 ├── database/
 ├── leads/
 ├── middlewares/
 ├── services/
 ├── types/
 └── utils/
prisma/
```

## Scripts
- `npm run dev` - development mode
- `npm run build` - compile TypeScript
- `npm run start` - run compiled bot
- `npm run prisma:generate` - Prisma client
- `npm run prisma:migrate` - apply migrations
