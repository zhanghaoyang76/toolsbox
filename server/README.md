# Toolsbox API

Independent Node.js backend for the product lab site.

## Stack

- Fastify
- TypeScript
- Zod validation
- Pino logging through Fastify
- Helmet, CORS, compression, rate limiting

## Scripts

```powershell
npm --workspace server run dev
npm --workspace server run build
npm --workspace server run start
npm --workspace server run lint
```

Default local URL:

```text
http://127.0.0.1:4000
```

## Initial API

- `GET /health`
- `GET /api/tools`
- `GET /api/tools/:slug`
- `POST /api/contact`

This backend is intentionally database-free for the first version. Add PostgreSQL, Redis, object storage, and job workers when user accounts, file conversion, task records, or paid quotas become real requirements.
