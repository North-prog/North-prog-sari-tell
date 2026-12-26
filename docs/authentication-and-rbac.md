# API authentication and administrator access

## Authentication

The administrator API uses short-lived JWT bearer tokens.

- `POST /api/admin/auth/login`
- `GET /api/admin/auth/me`

Login accepts an email address or phone number and a password:

```json
{
  "identifier": "admin@example.com",
  "password": "use-a-strong-password"
}
```

The login response includes an access token with a 15-minute lifetime. Send it on protected requests:

```
Authorization: Bearer <accessToken>
```

There is no public administrator registration endpoint. Customer registration and recovery flows are separate future work.

## First administrator provisioning

After PostgreSQL is available and the Prisma schema has been migrated, provision the first administrator from a trusted terminal. Set these environment variables only for the one-time command:

- `DATABASE_URL`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD` (minimum 14 characters)
- optional `ADMIN_PHONE`

Then run from the repository root:

```bash
pnpm --filter @saritell/api db:generate
pnpm --filter @saritell/api admin:create
```

The script hashes the password with bcrypt and assigns the `super_admin` role and the initial administrative permissions. It is safe to run again for the same email to rotate that administrator's password. Do not put real passwords or database credentials in Git, CI logs, or committed environment files.

Set `JWT_ACCESS_SECRET` to a unique random value of at least 32 characters. Example:

```bash
openssl rand -base64 48
```

## RBAC for admin controllers

Use both guards on protected admin controllers or routes:

```ts
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions("catalog:write")
```

Permission checks are resolved from the database on each guarded request, so role changes take effect without waiting for an existing token to expire. Do not expose write endpoints without these guards and a specific permission requirement.

## Current scope and production hardening

Implemented now: email/phone + password login, bcrypt password verification, 15-minute JWT access tokens, current-user endpoint, database-backed permission guard, and one-time super-admin provisioning.

Before production exposure, add distributed login throttling, refresh-token/session revocation, password reset and MFA for administrators, security event auditing, and integration tests. Keep the API behind HTTPS and store secrets in the hosting provider's secret manager.
