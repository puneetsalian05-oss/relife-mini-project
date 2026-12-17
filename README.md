# ReLife - Repair or Replace?

A responsive full-stack MVP for smarter electronics lifecycle decisions.

## Run locally

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown by Vite (normally http://localhost:5173).

Backend:

```bash
cd backend
npm install
npm run dev
```

The API runs at http://localhost:4000. SQLite database: `backend/relife.db`.

Copy `backend/.env.example` to `backend/.env` and set `JWT_SECRET` for production use.

## Implemented

- Responsive premium landing experience
- Smart Repair vs Replace Decision Engine
- Health checker, demo troubleshooting assistant and price estimator
- Sample repair shop and network directories
- Warranty tracker, device collection and maintenance reminders
- E-waste pickup request form
- Demo rewards, personal savings, business and recycling partner dashboards
- Premium responsive dashboards with charts, tables, quick actions and lifecycle timelines
- City/category repair search, provider profile previews and quote-request demo actions
- Persistent repair history with provider, cost, date and status
- Data-backed savings metrics combining decisions, devices, reminders and repairs
- Account profile updates and account-specific notifications
- Record delete and reminder completion controls
- CSV account summary export
- PWA manifest and offline-capable service worker shell
- Structured demo AI assistant and live OpenStreetMap location search
- Device photo/document uploads with MIME and size validation
- Integration status endpoint and environment-variable scaffolding
- CSV export, profile updates, account notifications and record deletion
- Express API, password hashing, JWT authentication and protected SQLite records

## External integrations

The MVP runs without credentials. Future integrations require:

- `GOOGLE_MAPS_API_KEY` for an embedded Google Map (enable Maps Embed API and restrict the key to your app origin)
- `AI_API_KEY` for live troubleshooting
- Email provider credentials
- Payment gateway credentials
- Recycling partner API credentials

Provider profiles outside Repair Shop Finder are demo/sample data. The finder uses Nominatim geocoding and OpenStreetMap/Overpass business data. Open Google Maps and OpenStreetMap links work without a Maps key; the embedded Google Map requires `GOOGLE_MAPS_API_KEY` and the Maps Embed API. Public nearby-business data may be unavailable or incomplete, in which case no sample businesses are shown. Results are unverified and may include electronics retailers rather than repair providers. The decision engine is a transparent rules-based aid, not a validated AI model.

## Submission documents

- [Project report](PROJECT_REPORT.md)
- [Viva and demo script](DEMO_SCRIPT.md)
- [Presentation outline](PRESENTATION_OUTLINE.md)
- [Viva questions and answers](VIVA_QUESTIONS.md)

## Demo account

Create a local account through the Account page. No demo account credentials are stored in the repository.
