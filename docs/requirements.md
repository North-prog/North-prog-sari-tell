# Sari Tell — Product Requirements

**Status:** Baseline agreed scope; detailed acceptance criteria and edge cases remain to be specified.

## 1. Business overview

Sari Tell is a physical retail store in Sari, Iran, selling technology gadgets, mobile accessories and related products. The platform must support in-store sales and online orders across Iran.

## 2. Product catalogue

Initial product groups:

1. Smartwatches and fitness bands
2. Earbuds, headphones and speakers
3. Chargers, cables and power banks
4. Phone cases, screen protectors and mobile accessories
5. Smart gadgets and smart-home products
6. Computer and laptop accessories
7. Electronic and digital tools
8. Special and trending technology products

Brand strategy: mixed catalogue covering established, value, trending and niche brands; no fixed brand restriction.

Product sourcing: a combination of store stock and supplier procurement. Exact stock quantities will not initially be shown to customers, but stock must be tracked internally.

### Product data and variants

- Product categories, subcategories and brands
- Product images and video
- Technical attributes, dynamically defined by category
- Multiple variants (such as color, model, capacity and version)
- Variant-specific price, stock, image, SKU and barcode
- Purchase cost, selling price, margin and price history
- Warranty details and authenticity / condition labels based on verified admin-entered data
- Related, complementary and compatible products
- Product ratings, reviews and moderated Q&A
- View/popularity indicators and quick purchase
- Discounted price and original price display

## 3. Storefront and discovery

- Clean, bright, minimal and professional visual direction
- Persian and English language support; RTL and LTR layouts
- New logo and visual identity required
- Homepage sections: promotional slider, category tiles, best sellers, newest products, special offers, trending products, popular brands, personalized recommendations, buying guides/articles, customer reviews and physical-store information
- Hybrid navigation: simple main navigation plus product mega-menu
- Advanced live search across product name, brand and model
- Dynamic filters by category, including brand, price, category, technical attributes, color, rating, discounts and availability/orderability
- Sorting by price, newest and best-selling
- Personalized recommendations for signed-in customers; popular and frequently viewed products for guests

## 4. Customer accounts

Registration is optional; guest checkout is supported.

Customer account capabilities:
- Profile and personal details
- Multiple saved addresses
- Order list and order tracking
- Purchase history and invoices
- Wishlist and product comparison
- Product reviews and ratings
- Product questions and answers
- SMS order notifications

Customer authentication must support both mobile number and email. The exact credential flows and verification policy will be finalized in the authentication design.

## 5. Cart, checkout and payment

- Edit quantities and remove items
- Apply coupon codes and automatic discounts
- Calculate shipping from address and configured shipping tariffs
- Select shipping method
- Show final payable amount before payment
- Persistent cart
- Guest checkout
- Final order confirmation before payment
- Online bank payment only
- Multiple payment gateways, configurable from the admin panel
- Transaction records, verified payment callbacks, idempotency, failed-payment handling and refunds

## 6. Shipping

Shipping methods:
- Post
- Tipax
- Local courier within Sari

Shipping prices are configured by administrators. The checkout calculates the applicable price from the configured tariff rules and destination / method. Carrier API integration and tracking capabilities require provider-specific validation.

## 7. Orders

Order lifecycle baseline:
- Pending payment
- Payment successful / order confirmed
- Preparing
- Handed to carrier
- Shipped
- Delivered
- Completed

Separate states and workflows are required for cancellation, failed payment, returns and refunds. Every state transition must be auditable.

## 8. Inventory and warehouse

- Support multiple warehouses in the future
- Stock receipts and issues
- Opening stock and stock adjustments
- Reserve stock during checkout/order confirmation according to the final reservation policy
- Release reservations on cancellation or expiry
- Low-stock alerts
- Stock movement history
- In-store sales connected to the same inventory ledger as online sales
- Out-of-stock but orderable products
- Supplier replenishment and purchase orders

Exact quantities are not displayed publicly at launch.

## 9. Suppliers and procurement

- Supplier profiles and contact / financial information
- Purchase orders and supplier invoices
- Product purchase costs
- Supplier balances, payable records and payments
- Purchase-cost history
- Compare supplier prices for the same product
- Estimated procurement lead time
- Receive goods into inventory after receipt confirmation

## 10. Returns and after-sales (RMA)

- Customer return requests
- Configurable return window
- Return reason and evidence
- Admin approval / rejection
- Returned-item condition assessment
- Exchange
- Refund
- Repair and warranty-service requests
- Customer-visible request tracking
- Full audit history of actions and decisions

## 11. Admin panel

Admin capabilities:
- Sales and performance dashboard
- Product and category management
- Brand management
- Product image and video management
- Purchase cost, selling price and profit management
- Inventory and warehouse management
- Order management and status transitions
- Customer management
- Discounts and coupon management
- Shipping methods and tariff management
- Review and Q&A moderation
- Warranty and supplier management
- Sales, profit and loss reporting
- Homepage banners and content management
- Articles and static pages
- SMS and notification management
- Admin users and role / permission management
- In-store sales entry connected to online inventory
- Excel report export

Admin access model: **multi-admin with role-based permissions (RBAC)**.

## 12. Discounts and pricing

- Manual pricing and formula-assisted pricing based on purchase cost and margin percentage
- Direct product discounts
- Coupon codes
- No customer bargaining / discount-request workflow

## 13. SMS and notifications

Multi-provider SMS architecture:
- Multiple provider adapters
- Configurable active/default provider
- OTP and transactional / marketing message categories
- Delivery logs and error tracking
- Retry handling with safe limits and duplicate prevention

Provider selection is not finalized.

## 14. Performance and caching

The solution must plan for:
- Cacheable page and data responses with explicit invalidation
- CDN delivery for images and static assets
- Server-side caching for frequent reads
- Database query optimization and appropriate caching
- Lazy loading for images and video

Cache invalidation must account for product price, stock, discount and content changes.

## 15. Infrastructure and storage

- Cloud hosting model
- Cloudflare for DNS, CDN, TLS, WAF and edge security
- Cloudflare R2 for product media and file storage
- Compute provider and server region are not selected
- Region selection must follow latency, availability and reachability tests from Iran
- PostgreSQL database must be backed up and recoverable
- Separate development, staging and production environments

Cloudflare is the edge/security and object-storage choice, not by itself the complete runtime for NestJS and PostgreSQL.

## 16. Technical choices

- Modular custom development
- Backend: Node.js + NestJS
- Frontend: Next.js + React
- Language: TypeScript
- Database: PostgreSQL
- ORM: Prisma
- UI: Tailwind CSS + shadcn/ui

## 17. Open decisions

The following must be resolved before production implementation:
- Cloud compute provider and region
- SMS providers and sender / OTP policy
- Payment gateway providers and settlement / refund behavior
- Carrier integration approach and tariff model
- Tax, invoice and accounting requirements
- Return eligibility rules and warranty policies
- Exact stock reservation timing and expiration
- Admin role matrix and approval controls
- Domain, deployment environments, monitoring and backup retention
- Privacy policy, terms, cookie policy and data-retention requirements
