# AI Adventure Game — API

Express + Supabase (Postgres + Auth) backend for the story-building game.

## Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com/) project

## Setup

1. **Create a Supabase project** and run `sql/schema.sql` in the SQL Editor (full DDL + RLS + triggers).

2. **Copy environment variables**

   ```bash
   copy .env.example .env
   ```

   Fill in:

   - `SUPABASE_URL` — Project URL
   - `SUPABASE_ANON_KEY` — anon public key (JWT verification)
   - `SUPABASE_SERVICE_ROLE_KEY` — service role (**keep secret**, server-only)
   - `CLIENT_ORIGIN` — Vite dev origin (comma-separated for multiple)

3. **Install and run**

   ```bash
   npm install
   npm run dev
   ```

   API: `http://localhost:3001` — health: `GET /health`

## API surface

All JSON responses use:

```json
{
  "success": true,
  "message": "",
  "data": {},
  "error": null
}
```

### Auth

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/auth/signup` | Body: `{ email, password, displayName? }` |
| POST | `/api/auth/login` | Body: `{ email, password }` — returns `session.access_token` |
| POST | `/api/auth/logout` | Stateless OK |
| GET | `/api/auth/me` | `Authorization: Bearer <access_token>` |

### Stories (JWT)

`POST /api/stories/create`, `GET /api/stories`, `GET /api/stories/:id`, `PATCH /api/stories/:id`, `DELETE /api/stories/:id`

### Chapters (JWT)

- `POST /api/chapters/create` — body includes `storyId`, `title`, `sortOrder?`
- `GET /api/chapters/story/:storyId` — list chapters (REST note: avoids `GET /api/chapters/:id` ambiguity)
- `PATCH /api/chapters/:chapterId`
- `DELETE /api/chapters/:chapterId`

### Scenes (JWT)

- `POST /api/scenes/create`
- `GET /api/scenes/chapter/:chapterId`
- `PATCH /api/scenes/:sceneId`
- `DELETE /api/scenes/:sceneId`

### Choices (JWT)

- `POST /api/choices/create`
- `GET /api/choices/scene/:sceneId`
- `PATCH /api/choices/:choiceId`
- `DELETE /api/choices/:choiceId`

### Progress (JWT)

- `POST /api/progress/save` — upserts `{ storyId, currentChapterId?, currentSceneId?, payload? }`
- `GET /api/progress/:storyId`
- `DELETE /api/progress/reset/:storyId`

### Game (optional bridge for current React client)

- `POST /api/game/message` — placeholder narrator; replace with your LLM integration.

## Security notes

- The server uses the **service role** key to query Postgres and **must** enforce ownership in code (done in controllers via `accessService`).
- **Never** expose the service role key to the browser.
- For direct Supabase from the browser, use the **anon** key + RLS policies from `sql/schema.sql`.

## Folder layout

```
server/
  src/
    config/       supabase client
    controllers/
    routes/
    middlewares/  auth, role, errors, validation
    services/     ownership checks
    utils/
    validations/  zod schemas
    app.js
    server.js
  sql/schema.sql
  .env.example
  package.json
  README.md
```
