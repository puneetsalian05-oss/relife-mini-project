# ReLife - Repair or Replace?

## 1. Project overview

ReLife is a full-stack electronics lifecycle management MVP. It helps users evaluate whether to repair, replace or responsibly recycle an electronic device. The central feature is a transparent Repair vs Replace Decision Engine based on editable costs and questionnaire values.

The system includes device profiles, warranty records, maintenance reminders, repair history, e-waste requests, sustainability rewards, savings, repair business tools and recycling partner tools.

## 2. Problem statement

Consumers often replace working electronics without comparing repair cost, remaining useful life, resale value, warranty coverage and environmental impact. ReLife provides a structured, understandable comparison and provides persistent personal lifecycle records.

## 3. Objectives

- Reduce avoidable electronic replacement.
- Improve awareness of repair options.
- Show repair cost as a replacement-cost percentage.
- Provide transparent cost-per-remaining-year calculations.
- Track warranties and maintenance.
- Provide a structured E-waste pickup request workflow.
- Demonstrate protected, persistent user records.

## 4. Scope

Included in the MVP:

- Account registration and login
- Password hashing with bcrypt
- JWT session authentication
- Device collection
- Repair and warranty records
- Maintenance reminders
- Repair vs Replace calculations
- Health questionnaire
- Demo troubleshooting assistant
- Indicative price estimator
- OpenStreetMap-based nearby business search (unverified results)
- E-waste booking request
- Demo rewards
- Personal savings
- Business dashboard
- Recycling partner dashboard
- Profile, notification and CSV export features
- Device document/photo upload
- PWA manifest and service-worker shell

## 5. Technology stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express |
| Database | SQLite |
| Authentication | bcryptjs, JWT |
| File upload | Multer |
| PWA | Web Manifest, Service Worker |
| Package management | npm |

The React TypeScript source is also present in `frontend/src`. The runnable static MVP is served from `frontend/dist`.

## 6. System architecture

```text
Browser
  |
  | HTTP / JSON
  v
Express API
  |
  +-- Authentication middleware
  +-- Protected CRUD routes
  +-- Upload validation
  +-- Integration fallback endpoints
  |
  v
SQLite database
```

Private user records are linked to `user_id` values. Protected routes require a valid JWT in the `Authorization: Bearer <token>` header.

## 7. Database tables

- `users`
- `devices`
- `decision_records`
- `warranties`
- `repair_history`
- `reminders`
- `ewaste_bookings`
- `rewards`
- `attachments`

## 8. Major modules

### Repair vs Replace Engine

The engine compares:

- Repair cost
- Replacement price
- Resale value
- Device age
- Fault severity
- Warranty status
- Previous repairs
- Remaining useful life

It calculates:

- Repair percentage of replacement cost
- Net cost per remaining year
- A Repair, Consider Repair, Replace or Recycle recommendation

This is a transparent rules-based educational aid, not a validated AI model.

### Health Checker

The health checker is a guided questionnaire. It does not test hardware directly.

### Troubleshooting Assistant

The assistant uses structured demo responses until `AI_API_KEY` is configured.

### Repair directories

Provider and network listings outside Repair Shop Finder are demonstration data. Repair Shop Finder uses OpenStreetMap data when available; results are unverified and may be incomplete or temporarily unavailable. It does not use Google Maps or Places.

### E-waste booking

Requests are saved locally. Actual pickup requires an integrated recycling partner.

## 9. API summary

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register account |
| POST | `/api/auth/login` | Login |
| GET/PATCH | `/api/auth/me` | Read/update profile |
| POST | `/api/decisions` | Save decision |
| GET | `/api/decisions` | Get decisions |
| GET/POST/PATCH/DELETE | `/api/devices` | Device records |
| GET/POST/PATCH/DELETE | `/api/warranties` | Warranty records |
| GET/POST/PATCH/DELETE | `/api/repair_history` | Repair history |
| GET/POST/PATCH/DELETE | `/api/reminders` | Maintenance reminders |
| GET/POST | `/api/ewaste_bookings` | Pickup requests |
| GET | `/api/summary` | Dashboard totals |
| GET | `/api/notifications` | Account notices |
| POST | `/api/upload` | File upload |
| GET | `/api/uploads` | Uploaded file metadata |
| POST | `/api/assistant` | Demo troubleshooting |
| POST | `/api/shops/search` | Demo shop search |

## 10. Security considerations

- Passwords are hashed before database storage.
- JWT access is required for private records.
- SQLite queries use prepared statements.
- Uploaded file types and sizes are validated.
- Environment secrets are excluded through `.gitignore`.
- Database and uploaded files are not committed.

## 11. Demo and external integration limitations

The following require external credentials or contractual partners:

- Google Maps / Places
- AI API
- Email provider
- Push notification provider
- Payment gateway
- Real reward partner
- Recycling partner pickup API

The app provides demo or fallback behaviour and labels it clearly.

## 12. Installation

```powershell
cd backend
npm install
npm start
```

Open `http://localhost:4000`.

For external credentials:

```text
backend/.env
```

Use `backend/.env.example` as the template.

## 13. Testing checklist

1. Register an account.
2. Log in.
3. Open the Decision Engine.
4. Enter costs and calculate a recommendation.
5. Add a device.
6. Add repair history.
7. Add a warranty.
8. Create a maintenance reminder.
9. Submit an E-waste pickup request.
10. Open business and partner dashboards.
11. Upload a JPG, PNG, WEBP or PDF.
12. Download the CSV summary.
13. Log out and confirm private records require login.
