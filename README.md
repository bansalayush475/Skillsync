# SkillSync

University collaboration platform for discovering complementary teammates, publishing projects, forming teams and collaborating.

## Stack

- Frontend: React, Vite, TypeScript, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL
- ORM: Prisma 7 with PostgreSQL driver adapter
- Validation: Zod
- Architecture: modular monolith in a single npm-workspaces repository

## Prerequisites

- Node.js 20.19+ or 22.12+ (use a current LTS release)
- npm
- Docker Desktop (or a local PostgreSQL server)
- Git

## Setup

1. Copy environment templates:

   ```powershell
   Copy-Item apps/api/.env.example apps/api/.env
   Copy-Item apps/web/.env.example apps/web/.env
   ```

2. Install dependencies from the repository root:

   ```powershell
   npm install
   ```

3. Start PostgreSQL:

   ```powershell
   docker compose up -d postgres
   ```

4. Generate Prisma Client and apply the initial migration:

   ```powershell
   npm run db:generate
   npm run db:migrate -- --name init
   ```

5. Start the frontend and backend:

   ```powershell
   npm run dev
   ```

## Local URLs

- Web: http://localhost:5173
- API: http://localhost:5000
- Health check: http://localhost:5000/api/v1/health

## Useful commands

```powershell
npm run dev:web
npm run dev:api
npm run db:studio
npm run build
```

## Current scope

This ZIP is the runnable foundation, not a completed production SaaS. It includes the workspace, starter UI, Express API, PostgreSQL/Prisma schema, initial health endpoint and setup documentation. Authentication, project workflows, matching, chat, GitHub integration, tests, deployment and production hardening are planned next.

## Security notes

The credentials in the local `.env.example` are development-only. Change them before any shared or production deployment. Never commit `.env` files.
