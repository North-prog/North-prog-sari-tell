# Sari Tell

A custom, modular e-commerce platform for Sari Tell, a retail store based in Sari, Iran. The platform is planned to support in-store sales and nationwide online sales.

## Project status

**Foundation / requirements phase.** The repository currently captures the agreed product scope and initial technical architecture. Business modules are not production-ready and payment, SMS, shipping, inventory, and authentication integrations must be implemented and tested before launch.

## Planned stack

- **Web:** Next.js, React, TypeScript
- **API:** NestJS, Node.js, TypeScript
- **Database:** PostgreSQL
- **Data access:** Prisma
- **UI:** Tailwind CSS and shadcn/ui
- **Infrastructure edge/security:** Cloudflare
- **Object storage:** Cloudflare R2
- **Hosting:** Cloud hosting provider to be selected after connectivity and latency tests from Iran

## Repository layout (target)

```
apps/
  web/                 # Next.js storefront and admin UI
  api/                 # NestJS API
packages/
  shared/              # Shared types, schemas and utilities
  config/              # Shared tooling configuration
prisma/                # Database schema and migrations
docs/                  # Requirements, architecture and delivery plan
```

## Documentation

- [Requirements](docs/requirements.md)
- [Architecture](docs/architecture.md)
- [Roadmap](docs/roadmap.md)

## Local development

The initial workspace and application scaffolding will be added in subsequent implementation steps. Do not deploy this repository as a live store yet.

## Language and regional requirements

The storefront is planned to support Persian (RTL) and English (LTR). Currency, tax, shipping, payment-provider and SMS-provider behavior must be configurable for the Iranian market. Store prices and financial records should use integer minor units / Rial-safe integer representations rather than floating-point arithmetic.

## Security

Never commit credentials, API tokens, private keys, production environment files, or customer data. Use environment variables and a secret manager appropriate to the selected hosting platform.
