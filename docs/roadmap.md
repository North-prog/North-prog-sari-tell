# Sari Tell — Initial Delivery Roadmap

This roadmap is a proposed sequence, not a claim that the listed features have already been implemented.

## Phase 0 — Product and technical foundation
- Confirm requirements and unresolved business policies
- Establish monorepo, coding standards and environment strategy
- Add CI checks, formatting, linting and type checking
- Define database conventions and migration workflow

## Phase 1 — Core catalogue
- Categories, brands, products and category-specific attributes
- Product variants, SKU / barcode and media metadata
- R2 media adapter
- Public home, category, search and product pages
- Admin catalogue management

## Phase 2 — Identity and administration
- Customer registration / login with mobile and email options
- Guest checkout identity handling
- Multi-admin RBAC, audit log and admin security / 2FA
- Customer profile and address book

## Phase 3 — Pricing, inventory and procurement
- Price and margin management
- Discounts and coupons
- Warehouse model, stock ledger and reservations
- Suppliers, purchase orders and receiving
- In-store sale recording against shared inventory

## Phase 4 — Cart, checkout and orders
- Persistent cart and guest checkout
- Shipping tariffs and delivery methods
- Order lifecycle and customer tracking
- Transactional consistency and order audit history

## Phase 5 — Payments and notifications
- Payment gateway adapter framework
- Verified callbacks, idempotency and reconciliation
- Refund workflow
- Multi-provider SMS adapters, OTP and delivery logs

## Phase 6 — Returns, content and reporting
- RMA, exchange, warranty and repair workflows
- Reviews and moderated Q&A
- Homepage content, banners, articles and pages
- Sales / margin reports and Excel export

## Phase 7 — Hardening and launch
- Security review and abuse testing
- Load and performance testing
- Cache invalidation verification
- Backup restore drill and disaster recovery plan
- Accessibility, RTL/LTR and browser testing
- Iran connectivity / hosting-region measurements
- Legal, privacy, terms, operational and support readiness

## Definition of done

A module is not complete merely because its UI exists. It requires validated business rules, API authorization, database constraints and migrations, error handling, auditability where relevant, automated tests, and documented operational behavior.
