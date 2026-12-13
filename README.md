# ADVORA

AI-powered advertising and marketing automation platform.

## Initial stack
- Next.js App Router + TypeScript
- Neon PostgreSQL + Prisma
- Better Auth
- Internationalization: Swahili (`sw`) and English (`en`) at launch, designed for additional locales

## Development
1. Copy `.env.example` to `.env.local` and fill the required values.
2. Install dependencies with `npm install`.
3. Generate Prisma client with `npm run db:generate`.
4. Apply schema with `npm run db:migrate`.
5. Start with `npm run dev`.

Do not commit secrets. Media files must use object storage, not the deployment filesystem. Publishing jobs must be processed through a durable queue/worker rather than relying on a web request staying alive.

## Required environment variables

- `DATABASE_URL`: Neon pooled PostgreSQL connection string.
- `POSTGRES_URL_NON_POOLING`: direct Neon connection string used by Prisma migrations.
- `BETTER_AUTH_SECRET`: high-entropy Better Auth secret.
- `BETTER_AUTH_URL`: canonical application URL.
- `NEXT_PUBLIC_APP_URL`: public application URL.
- `OPENAI_API_KEY`: server-only OpenAI key for AI Ad Studio.
- `OPENAI_MODEL`: optional model override (defaults to `gpt-4.1-mini`).

The API rate-limit migration is applied by `prisma migrate deploy` during the production build. Do not put provider secrets in client-side variables.

## Workspace permissions

- MEMBER: read workspace products and campaigns.
- MANAGER: create and edit products and campaigns.
- ADMIN / OWNER: delete products and campaigns.

Authentication endpoints and AI ad generation use database-backed rate limits.
