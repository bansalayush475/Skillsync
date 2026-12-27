# SkillSync Architecture

## Architecture style

Modular monolith in one npm workspaces repository.

- `apps/web`: React client.
- `apps/api`: Express API and business modules.
- `packages/shared`: shared contracts and types.

## Request flow

Browser -> Express route -> middleware -> controller -> service -> repository/Prisma -> PostgreSQL.

Keep business rules in services. Keep route handlers thin. Validate all external input.

## Initial modules

- auth
- users
- profiles
- skills
- projects
- teams
- matching

## Planned infrastructure

Redis caching, BullMQ background jobs, Socket.IO real-time messaging, S3-compatible file storage, OpenTelemetry and Sentry.
