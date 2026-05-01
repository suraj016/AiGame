# AI Adventure Game

React (Vite) frontend and Node (Express) backend that powers a text adventure using the [Replicate](https://replicate.com/) API.

## Prerequisites

- Node.js 18+
- A [Replicate API token](https://replicate.com/account/api-tokens)

## Setup

1. **Server environment**

   Copy the example env file and add your key:

   ```bash
   copy server\.env.example server\.env
   ```

   Edit `server/.env` and set `VITE_REPLICATE_API_KEY` (same variable name works for a shared `.env`; the server reads it via `process.env`).

2. **Install dependencies**

   From the repo root:

   ```bash
   npm run install:all
   ```

   Or install in each folder: `npm install` in `client/` and `server/`.

## Run locally

Open two terminals from the project root.

**Terminal 1 — API (port 3001)**

```bash
npm run dev:server
```

**Terminal 2 — UI (port 5173, proxies `/api` to the server)**

```bash
npm run dev:client
```

Open `http://localhost:5173`.

## Project layout

- `client/` — Vite + React app (`/`, `/game`)
- `server/` — Express API (`POST /api/game/message`, `GET /health`)

## Notes

- Vite expects `client/index.html` at the **client root** (not under `public/`). Static assets still go in `client/public/`.
- Default Replicate model is `meta/meta-llama-3-8b-instruct` in `server/services/replicateService.js`; change `MODEL_ID` if you prefer another model.
