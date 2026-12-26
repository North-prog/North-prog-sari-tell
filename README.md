# Sari Tell

A custom modular e-commerce platform for Sari Tell, a retail store based in Sari, Iran. The platform is planned to support in-store sales and nationwide online sales.

## Current status

**Runnable starter scaffold.** The repository now contains a pnpm monorepo with a Next.js Persian RTL storefront, a NestJS API health endpoint, and a shared TypeScript package. This is not a production-ready commerce system. Catalog persistence, authentication, admin workflows, inventory, checkout, payments, shipping, returns, SMS, tests and deployment automation remain to be implemented.

## Stack

- **Web:** Next.js 16, React 19, TypeScript
- **API:** NestJS 12, Node.js, TypeScript
- **Database:** PostgreSQL (local Docker service is provided)
- **Data access:** Prisma (planned; schema not yet defined)
- **UI:** Tailwind CSS and shadcn/ui (planned)
- **Infrastructure:** Cloudflare edge/security and R2 object storage; application hosting provider to be selected after connectivity tests from Iran

## Repository layout

```
apps/
  web/                 # Next.js storefront starter (Persian RTL)
  api/                 # NestJS API starter
packages/
  shared/              # Shared TypeScript contracts
docs/                  # Requirements, architecture and delivery plan
docker-compose.yml     # Local PostgreSQL
```

## Requirements

- Node.js 22.12+
- pnpm 12+
- Docker Engine with Docker Compose (for local PostgreSQL)

## Local development

1. Install pnpm if it is not available: `corepack enable`
2. Install dependencies from the repository root: `pnpm install`
3. Start PostgreSQL: `docker compose up -d postgres`
4. Start both applications: `pnpm dev`
5. Open the storefront at http://localhost:3000
6. Check the API at http://localhost:4000/api/health

Run only one app with `pnpm dev:web` or `pnpm dev:api`. Build with `pnpm build`.

Copy `.env.example` to `.env` and configure local values before connecting services. The current API health endpoint does not require the database yet.

## Documentation

- [Requirements](docs/requirements.md)
- [Architecture](docs/architecture.md)
- [Roadmap](docs/roadmap.md)

## Regional and financial requirements

The storefront is planned to support Persian (RTL) and English (LTR). Currency, tax, shipping, payment-provider and SMS-provider behavior must be configurable for the Iranian market. Financial amounts must use integer Rial/Toman-safe representations, never floating-point arithmetic.

## Security

Never commit credentials, API tokens, private keys, production environment files, or customer data. Use environment variables and a secret manager appropriate to the selected hosting platform. The password in the local Docker Compose file is for development only and must never be reused in production.
