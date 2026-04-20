# Hackathon Backend Starter (Express + TypeScript)

Lightweight feature-based backend starter for hackathons.

## Stack

- Node.js
- Express
- TypeScript
- Firestore (`firebase-admin`)
- Google OAuth / OpenID Connect (`passport`, `passport-google-oidc`)
- Zod validation
- ADK-style AI orchestration layer under `src/features/ai/adk`

## Architecture

Simple feature-first flow:

`route -> controller -> service -> repository`

- Controllers stay thin
- Services hold business logic
- Repositories handle Firestore only
- OAuth logic isolated in `src/features/auth`
- AI orchestration isolated in `src/features/ai/adk`

## Quick Setup

1. Install dependencies:

```bash
npm install
```

2. Create your environment file:

```bash
cp .env.example .env
```

3. Fill in Google OAuth values in `.env` and set `FIREBASE_SERVICE_ACCOUNT_PATH` to your Firebase Admin SDK JSON file.

4. Start the dev server:

```bash
npm run dev
```

## Scripts

- `npm run dev` - run in dev mode with `tsx watch`
- `npm run build` - compile TypeScript to `dist/`
- `npm run start` - run compiled app
- `npm run lint` - type-check with `tsc --noEmit`

## API Routes

### Health

- `GET /api/v1/health`

### Auth

- `GET /api/v1/auth/login`
- `GET /api/v1/auth/google`
- `GET /api/v1/auth/google/callback`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`

### Users (protected)

- `GET /api/v1/users/me`
- `PATCH /api/v1/users/me`

### AI (protected)

- `POST /api/v1/ai/summarize`

## API Docs

- Swagger UI: `GET /api-docs`
- OpenAPI JSON: `GET /api-docs.json`

### Swagger Bearer Token (dev)

- Set `SWAGGER_BEARER_TOKEN` in `.env`
- Optional: set `SWAGGER_BEARER_USER_ID` (defaults to `swagger-dev-user`)
- In Swagger UI, click `Authorize` and paste the token value only
- Protected routes (`/api/v1/users/me`, `/api/v1/ai/summarize`) accept this bearer token in dev

## Notes

- Session-based auth is used for hackathon speed (`express-session`).
- Firebase Admin uses a service-account JSON file path via `FIREBASE_SERVICE_ACCOUNT_PATH`.
- Gemini-backed AI orchestration uses `GEMINI_API_KEY`.
