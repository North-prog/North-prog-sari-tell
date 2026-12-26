# Sari Tell — Initial Architecture

## 1. Architectural style

Use a modular monolith as the initial deployment model, with clear domain boundaries and dependency rules. This avoids premature microservice complexity while preserving the option to extract high-load or independently operated modules later.

The frontend and API are separate applications in a monorepo. The API owns business rules and persistence; the browser must not access PostgreSQL or privileged provider credentials directly.

## 2. Target workspace

```
apps/
  web/                    # Next.js storefront, customer account and admin UI
  api/                    # NestJS REST API
packages/
  shared/                 # Shared contracts and validation schemas
  config/                 # Shared lint / TypeScript configuration
prisma/
  schema.prisma
docs/
```

A pnpm workspace is the proposed package manager layout. Exact package versions should be pinned during scaffold implementation and updated through controlled dependency maintenance.

## 3. Backend domain modules

Proposed NestJS modules:
- AuthModule — customer and admin authentication, sessions, OTP
- UsersModule — customer profiles and addresses
- AdminAccessModule — admin accounts, roles and permissions
- CatalogModule — products, categories, brands and attributes
- MediaModule — media metadata and R2 integration
- PricingModule — price rules, purchase costs, discounts and coupons
- InventoryModule — warehouses, stock ledger, reservations and adjustments
- ProcurementModule — suppliers, purchase orders and receiving
- CartModule — persistent carts and cart pricing
- CheckoutModule — address validation, shipping quote and order creation
- OrdersModule — order lifecycle and audit trail
- PaymentsModule — gateway adapters, callbacks, reconciliation and refunds
- ShippingModule — methods, tariffs, carrier adapters and tracking
- ReviewsModule — ratings, reviews and moderated Q&A
- ReturnsModule — RMA, exchange, refund and warranty service
- NotificationsModule — provider-agnostic SMS and notification dispatch
- ContentModule — banners, pages, articles and homepage content
- ReportingModule — sales, margin, inventory and export reports
- StoreSalesModule — point-of-sale / in-store sales connected to inventory
- AuditModule — security and business audit events

## 4. Frontend areas

- Public storefront: home, category, search, product detail, cart and checkout
- Customer area: profile, addresses, orders, invoices, wishlist, comparison, reviews and returns
- Admin area: dashboard and permission-controlled management modules
- Shared design system: RTL/LTR-aware components and accessible responsive patterns

## 5. Data and consistency principles

- PostgreSQL is the source of truth for orders, payments, inventory and financial records.
- Use integer monetary amounts in a clearly documented currency unit; never use floating-point values for money.
- Inventory changes are recorded as ledger movements; avoid silently overwriting stock counts.
- Order, payment, stock-reservation and refund operations must be transactional where required.
- External payment callbacks must be authenticated / verified and idempotent.
- Do not mark an order paid based only on the customer's browser redirect.
- Use audit records for admin actions and sensitive state transitions.
- Keep provider-specific behavior behind adapters (payment, SMS, shipping, object storage).
- Store media binaries in R2; store metadata and object keys in PostgreSQL.
- Apply explicit cache invalidation for product, price, stock and content changes.

## 6. Security baseline

- Role-based access control for multiple administrators
- Stronger authentication policy for administrators, including planned 2FA
- Rate limiting and abuse protection for login, OTP and public endpoints
- Secure, HTTP-only session cookies where applicable
- CSRF protection appropriate to the chosen authentication mechanism
- Input validation at API boundaries
- Secret management through environment variables / platform secret manager
- Audit logging for privileged operations
- Backups, restore tests and least-privilege service credentials

## 7. Infrastructure outline

- Cloudflare: DNS, CDN, TLS, WAF and edge protection
- Cloudflare R2: object storage
- Cloud compute: Next.js and NestJS runtime (provider pending)
- Managed or self-hosted PostgreSQL with tested backups (provider pending)
- Separate development, staging and production environments
- Observability: structured logs, error tracking, health checks and uptime monitoring

## 8. Deployment evolution

Start with a modular monolith and a small number of independently deployable processes. Split services only when measurable scaling, reliability, team ownership or security requirements justify it. Do not put PostgreSQL on an edge runtime or assume Cloudflare R2 is a relational database.
