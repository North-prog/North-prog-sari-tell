# Sari Tell

A custom modular e-commerce platform for Sari Tell, a retail store based in Sari, Iran. The platform is planned to support in-store sales and nationwide online sales.

## Current status

**Starter application and initial database model.** The repository contains a pnpm monorepo, a Next.js Persian RTL storefront, a NestJS API, a Prisma/PostgreSQL data model and a shared TypeScript package. This is not a production-ready commerce system. Business services, authentication, admin workflows, inventory operations, checkout, payment integrations, shipping integrations, SMS, tests and deployment automation remain to be implemented.

## Stack

- **Web:** Next.js 16, React 19, TypeScript
- **API:** NestJS 12, Node.js, TypeScript (ES modules)
- **Database:** PostgreSQL 17 for local development
- **Data access:** Prisma ORM 7.10.1 with PostgreSQL driver adapter
- **UI:** Tailwind CSS and shadcn/ui (planned)
- **Infrastructure:** Cloudflare edge/security and R2 object storage; application hosting provider to be selected after connectivity tests from Iran

## Repository layout

```
apps/
  web/                 # Next.js storefront starter (Persian RTL)
  api/                 # NestJS API and Prisma service
packages/
  shared/              # Shared TypeScript contracts
prisma/
  schema.prisma        # Initial commerce data model
  migrations/          # Generated database migrations
docs/                  # Requirements, architecture, data model and roadmap
docker-compose.yml     # Local PostgreSQL
```

## Requirements

- Node.js 22.12+
- pnpm 10.30.3 (Corepack reads the pinned version from `package.json`)
- Docker Engine with Docker Compose (for local PostgreSQL)

## Local development

1. Enable pnpm: `corepack enable`
2. Install dependencies from the repository root: `pnpm install`
3. Copy `.env.example` to `.env`
4. Start PostgreSQL: `docker compose up -d postgres`
5. Create/apply the initial development migration: `pnpm --filter @saritell/api db:migrate -- --name init`
6. Start both applications: `pnpm dev`
7. Open the storefront at http://localhost:3000
8. Check API health at http://localhost:4000/api/health and database connectivity at http://localhost:4000/api/health/database

Database commands (from the repository root):

- `pnpm --filter @saritell/api db:generate` — generate the typed client
- `pnpm --filter @saritell/api db:migrate` — create/apply a development migration
- `pnpm --filter @saritell/api db:deploy` — apply committed migrations in deployment
- `pnpm --filter @saritell/api db:studio` — open Prisma Studio

Run one app with `pnpm dev:web` or `pnpm dev:api`. Build with `pnpm build`.

## Documentation

- [Requirements](docs/requirements.md)
- [Architecture](docs/architecture.md)
- [Data model](docs/data-model.md)
- [Roadmap](docs/roadmap.md)

## Financial and inventory rules

Money is stored as integer Rial amounts (BIGINT), never floating-point values. API responses must serialize BigInt as strings. Inventory changes must update stock levels and append a stock movement in one database transaction. Public product pages must not expose exact stock counts.

## Security

Never commit credentials, API tokens, private keys, production environment files, or customer data. Payment gateway secrets must be held in environment/secret storage, not in the database's public configuration fields. The password in the local Docker Compose file is for development only and must never be reused in production.
