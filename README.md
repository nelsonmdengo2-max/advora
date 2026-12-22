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
