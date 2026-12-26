# Initial database model

This is the first relational model for the Sari Tell modular monolith. It is a foundation for implementation, not a claim that every business workflow is already implemented.

## Domains

- Identity and access: users, addresses, roles, permissions, role assignments.
- Catalog: categories, brands, products, variants, media, category-defined attributes.
- Inventory: warehouses, per-variant stock levels, immutable stock movement ledger, temporary reservations.
- Procurement: suppliers, purchase orders, goods receipts and receipt lines.
- Commerce: carts, cart items, coupons, orders and immutable order-item snapshots.
- Payments: configurable gateways, payment transactions with idempotency keys, refunds.
- Fulfilment: shipping methods and shipments.
- Customer care: moderated product reviews and return requests.
- Governance: audit log.

## Financial representation

All monetary values are PostgreSQL `BIGINT` and Prisma `BigInt`, expressed in the currency unit declared on the record. The current default is IRR. API boundaries must serialize these values as decimal strings; JavaScript floating-point numbers must not be used for money. Coupon percentage values are basis points (10000 = 100%).

## Inventory invariants

- `onHand` is physical stock; `reservedQuantity` is stock held for unpaid or processing orders.
- Available stock is `onHand - reservedQuantity`.
- A stock change must update `InventoryLevel` and append a `StockMovement` in the same database transaction.
- Reservation, release, receipt and deduction operations must be idempotent and protected by database transactions/conditional updates.
- Do not expose exact inventory counts on the public storefront.

## Orders and payments

- Order-item names, SKU, unit price and totals are snapshots; later catalog edits must not rewrite historical orders.
- Order and payment statuses are separate state machines.
- A payment callback is not proof of payment until the server verifies it with the gateway.
- Use the unique payment `idempotencyKey` and provider reference to prevent duplicate callback processing.
- Gateway credentials must live in environment/secret storage, never in `publicConfig` or source control.

## Deliberate follow-up work

Before production migrations, validate the schema against the final operational rules, add database check constraints for non-negative quantities and valid price ranges, and design transactional services for inventory, checkout, payment verification and refunds. Also add customer Q&A, SMS delivery logs, notification preferences, in-store POS sales, supplier balances and multi-warehouse transfer workflows in their respective implementation phases.
