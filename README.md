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

## Deploying to Vercel

The build runs `prisma generate` → migrations → `next build`. Set these
environment variables in **Vercel → Project → Settings → Environment Variables**
(for *Production*, *Preview* and *Development*):

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Pooled runtime connection string (Neon `-pooler` / port 6543). |
| `DATABASE_URL_UNPOOLED` | Recommended | Non-pooled connection string (Neon without `-pooler` / port 5432). Referenced by the Prisma schema and used by migrations; the Neon Vercel integration sets it automatically. If omitted, the build falls back to `DIRECT_URL`, then `DATABASE_URL`. |
| `BETTER_AUTH_SECRET` | Yes | High-entropy secret, at least 32 chars (`openssl rand -base64 32`). The app throws at runtime without it. |
| `NEXT_PUBLIC_APP_URL` | Recommended | Public URL, e.g. `https://your-domain.vercel.app`. Auth also trusts `VERCEL_URL` automatically. |
| `ADMIN_EMAILS` | Optional | Comma-separated emails granted the ADMIN role at sign-up. |
| `OPENAI_API_KEY` | Optional | When empty, the built-in AI provider is used. |

If migrations cannot reach the database, set `SKIP_MIGRATIONS=1` to build
without them, but the database will not have the schema applied until you run
`npm run db:deploy` against it.
