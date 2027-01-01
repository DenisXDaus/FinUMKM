# FinUMKM

FinUMKM is a pnpm/npm workspace with a Next.js frontend and an Express API backed by PostgreSQL through Prisma.

## Requirements

- Node.js 20 or newer
- PostgreSQL 15 or a PostgreSQL-compatible Neon database
- pnpm 10 (recommended) or npm

## Local setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string. Keep `.env` private; it is ignored by Git.
2. Set `SESSION_SECRET` to a random secret with at least 32 characters.
3. Install dependencies from the repository root:

   ```sh
   pnpm install
   ```

   With npm, use `npm install` from the repository root.

4. Stop any running backend process, then generate Prisma Client, apply migrations, and add the demo account:

   ```sh
   pnpm db:setup
   ```

   With npm, use `npm run db:setup`.

5. Start both applications:

   ```sh
   pnpm dev
   ```

   With npm, use `npm run dev`.

The frontend is available at `http://localhost:3000`; the API listens on `http://localhost:4000`. To run either separately, use `pnpm dev:frontend` / `pnpm dev:backend` or `npm run dev:frontend` / `npm run dev:backend`.

The seeded demo login is `demo@finumkm.local` with password `FinUMKM-demo-2026`. Change these with `DEMO_EMAIL` and `DEMO_PASSWORD` before seeding if needed. The seed command does not overwrite an existing account.

## Database commands

- `pnpm db:generate` / `npm run db:generate` regenerates Prisma Client.
- `pnpm db:setup` / `npm run db:setup` deploys migrations and runs the seed.
- `pnpm build` / `npm run build` builds the backend and frontend.

During local development, set `NEXT_PUBLIC_API_URL` if the API is hosted somewhere other than `http://localhost:4000`. Production Vercel builds use the same-origin `/api` route.

`GEMINI_API_KEY` is optional. Without it, chat uses deterministic app guidance and database-backed financial responses. With it, Gemini can answer how-to questions for the documented app pages; these requests do not receive financial context or financial-action tools. Financial questions use summarized business figures supplied by the backend; customer names, phone numbers, and email addresses are excluded. Gemini may create a price-change proposal, but amounts are calculated by the backend and changes require owner approval.

## Vercel deployment

Deploy the monorepo as one Vercel project with the project root directory set to `frontend`. Enable **Include source files outside of the Root Directory in the Build Step**, since the API function imports the Express app from `backend/`. The frontend Vercel build command generates Prisma Client and builds the backend before building Next.js; it does not migrate or seed the database.

Configure `DATABASE_URL` and `SESSION_SECRET` in the Vercel project environment. Remove any `NEXT_PUBLIC_API_URL` value from Vercel; production always calls the same-origin `/api` function. Set `CORS_ORIGIN` only when allowing additional frontend origins. `GEMINI_API_KEY` remains optional. The deployment settings and environment variables must be configured in the Vercel dashboard; no deployment is performed by the local build.
