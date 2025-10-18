# Diffly — AI-powered Competitor Differentiation Analyzer

Sleek, modern SaaS landing page and a backend that analyzes how your product stands out from competitors. Built with:

- Frontend: React + Vite
- Charts: Chart.js via react-chartjs-2
- PDF Export: html2canvas + jsPDF (client-side)
- Backend: Express (Node.js)
- Scraping: fetch + Cheerio (no headless browser required), optional Browserless can be added later

## Quick start

- Development: `npm install` then `npm run dev`
  - Vite dev server: http://localhost:5173
  - API server: http://localhost:3000
- Production build: `npm run build` then `npm start` (serves the built frontend from Express at :3000)

## Environment variables

Optionally set these in a `.env` file at repository root:

- `PORT` (default 3000)
- `OPENAI_API_KEY` (not required; the analyzer falls back to a heuristic engine)
- `BROWSERLESS_URL` (not required; currently using fetch + Cheerio)

## API

POST `/api/analyze`

Body:

```json
{
  "productUrl": "https://yourdomain.com",
  "competitors": ["https://competitor1.com", "https://competitor2.com"]
}
```

Response: JSON containing differentiation score, overlap percentage, USPs, repositioning ideas, tone and pricing summaries, and chart datasets for the frontend.

## Notes

- The scraper uses standard fetch + Cheerio to avoid heavy headless browser dependencies. You can integrate Browserless/Puppeteer later for JS-heavy sites.
- If no API keys or special services are configured, the analyzer still works using heuristics.
