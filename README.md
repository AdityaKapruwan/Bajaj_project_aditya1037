# BFHL API — Chitkara University 2026 | Class of 2027

REST APIs: **POST /bfhl** and **GET /health**.

## Setup

1. Clone the repo and install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set:
   - `OFFICIAL_EMAIL` — Your Chitkara official email (e.g. `your.name@chitkara.edu.in`)
   - `GEMINI_API_KEY` — Get a free key from [Google AI Studio](https://aistudio.google.com) (Sign in → Get API Key → Create key)

3. Run locally:
   ```bash
   npm start
   ```
   Server runs at `http://localhost:3000` (or `PORT` from `.env`).

## API Reference

### GET /health

**Response (200):**
```json
{
  "is_success": true,
  "official_email": "YOUR CHITKARA EMAIL"
}
```

### POST /bfhl

Send exactly one key per request.

| Key         | Input           | Output              |
|------------|-----------------|---------------------|
| fibonacci  | Integer (1–100) | Fibonacci series   |
| prime      | Integer array   | Prime numbers only  |
| lcm        | Integer array   | LCM value           |
| hcf        | Integer array   | HCF value           |
| AI         | Question string | Single-word answer  |

**Success (200):**
```json
{
  "is_success": true,
  "official_email": "YOUR CHITKARA EMAIL",
  "data": ...
}
```

**Errors:** `400` (validation), `404` (route), `500` (server), `503` (AI unavailable). All error responses include `is_success: false` and `official_email`.

## Deployment

### Vercel

1. Push code to a **public** GitHub repository.
2. Log in at [vercel.com](https://vercel.com) → **New Project** → **Import** your repo.
3. Set **Environment Variables**: `OFFICIAL_EMAIL`, `GEMINI_API_KEY`.
4. Deploy and copy the **public URL** (e.g. `https://your-app.vercel.app`).
5. APIs: `GET https://your-app.vercel.app/health`, `POST https://your-app.vercel.app/bfhl`.

### Railway

1. Push to GitHub. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub**.
2. Select your repository.
3. Add variables: `OFFICIAL_EMAIL`, `GEMINI_API_KEY`.
4. Deploy and copy the generated **public URL**.

### Render

1. Push to GitHub. Go to [render.com](https://render.com) → **New** → **Web Service**.
2. Connect repository, choose **Node**.
3. Build: `npm install`, Start: `npm start`.
4. Add **Environment Variables**: `OFFICIAL_EMAIL`, `GEMINI_API_KEY`.
5. Deploy and copy the **service URL**.

### Local testing with ngrok

```bash
npm start
# In another terminal:
ngrok http 3000
```

Use the ngrok URL for testing; keep the local server running (URLs expire when ngrok or server stops).

## Tech Stack

- Node.js, Express
- Google Gemini (AI key)
- Deployable on Vercel, Railway, Render

## License

For Chitkara University 2026 qualifier use.
