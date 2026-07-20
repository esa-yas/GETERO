# Getero Web

Next.js 15 App Router frontend for **Getero Enterprise OS**.

## Scripts

```bash
pnpm --filter @getero/web dev
pnpm --filter @getero/web build
pnpm --filter @getero/web start
pnpm --filter @getero/web lint
pnpm --filter @getero/web test:e2e
```

## Environment

Copy `.env.example` to `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_AI_URL=http://localhost:8000
```

## Theme notes

- Display font: Outfit (`--font-outfit`)
- Body font: Source Sans 3 (`--font-source-sans`)
- Accent: teal `#0D9488` on deep slate/charcoal surfaces
- Prefer `surface` / mesh utilities over flat panels
