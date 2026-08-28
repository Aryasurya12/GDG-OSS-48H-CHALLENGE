# GDG EventHub

GDG EventHub is a modern campus-event platform built for discovering and registering for technical community events.

This repository contains the GDG EventHub application used for the **GDG on Campus Open Source Core Team selection process**. 

Candidates who have completed the OSS Core interview are provided this repository as the starting point for a time-bound practical challenge. The purpose of the challenge is to evaluate how effectively a candidate can understand an existing codebase, learn unfamiliar technologies, improve software, work with Git/GitHub, implement engineering workflows, deploy an application, and communicate their work.

> **Important:** This repository is provided only to candidates participating in the GDG on Campus OSS Core Team selection process. 

---

## About the Application

The GDG EventHub application is designed for campus technical events. Its main functionalities include:
* Event discovery
* Search
* Filtering
* Event details
* Registration
* Backend API
* Health endpoint

### Features
* Browse a curated list of upcoming technical events.
* Search and filter events by title, category, or speaker.
* View detailed event information.
* Functional event registration flow.
* Full REST API providing event data.

### Tech Stack
**Frontend:**
* React
* Vite
* React Router
* Axios

**Backend:**
* Node.js
* Express.js
* Local JSON data

**Testing:**
* Vitest
* React Testing Library
* Jest
* Supertest

---

## Architecture

```text
React / Vite Frontend
       │
       │ HTTP API
       ▼
Express Backend
       │
       ▼
Local JSON Data
```
The application consists of a React Single Page Application (SPA) that communicates with a Node.js/Express API backend, which serves mock data from a local JSON file.

---

## Local Setup

### 1. Clone
Clone the repository to your local machine:
```bash
git clone https://github.com/Aryasurya12/GDG-OSS-48H-CHALLENGE.git
cd GDG-OSS-48H-CHALLENGE
```

### 2. Environment setup
Copy the example environment variables file to set up your local configuration:
```bash
cp .env.example .env
```

### 3. Backend installation and start
Open a terminal and start the Express server:
```bash
cd backend
npm install
npm start
```
The backend API will run on `http://localhost:5000`. Leave this terminal running.

### 4. Frontend installation and start
Open a new terminal, navigate to the frontend directory, and start the Vite dev server:
```bash
cd frontend
npm install
npm run dev
```
The frontend application will run on `http://localhost:5173`.

### 5. Tests
To run frontend tests:
```bash
cd frontend
npm test
```

To run backend tests:
```bash
cd backend
npm test
```

---

## API Documentation

### `GET /health`
Check API health status.
* **Response `200 OK`:** `{ "status": "ok" }`

### `GET /api/events`
Retrieve all upcoming events.
* **Response `200 OK`:** Array of event objects.

### `GET /api/events/:id`
Retrieve a specific event by ID.
* **Response `200 OK`:** Single event object.
* **Response `404 Not Found`:** `{ "error": "Event not found" }`

### `POST /api/register`
Register a user for an event.
* **Request Body:** `{ "name": "John Doe", "email": "john@example.com", "college": "GDG Campus", "eventId": "event-001" }`
* **Response `201 Created`:** `{ "message": "Registration successful", "registration": { ... } }`
* **Response `400 Bad Request`:** `{ "error": "Missing required fields..." }`

---
---

## Candidate Submission — GDG OSS Core Team Challenge

This section documents the work completed for the 48-Hour Challenge by Aditya Anand Chavan (fork: adiiwithgit).

### Architecture Understanding

The application is a two-tier system: a React (Vite) single-page frontend communicating over HTTP with an Express REST API backend. The backend serves event data from a local JSON file (`backend/src/data/events.json`) and stores registrations in an in-memory array — there is no persistent database, so registration data resets on server restart. The frontend reads the backend's base URL from the `VITE_API_URL` environment variable (`frontend/src/services/api.js`), falling back to `http://localhost:5000/api` for local development. Routes are cleanly separated: `backend/src/routes/events.js` handles event reads, `backend/src/routes/registrations.js` handles registration writes.

### UI/UX Improvements (Task 2)

1. **Live capacity updates after registration.** Previously, the "X / Y registered" count on the event page never updated after a successful registration — `EventPage.jsx` had a leftover comment (`// Could optionally refresh event data here...`) marking this as unfinished. Fixed by extracting `fetchEvent` out of the initial `useEffect` so it can be re-invoked from the registration form's `onSuccess` callback, giving users immediate, accurate feedback without a page reload.
2. **Accessible error/success announcements.** The registration form's success and error messages had no ARIA roles, so screen reader users received no feedback after submitting. Added `role="status" aria-live="polite"` to the success message and `role="alert" aria-live="assertive"` to the error message in `RegistrationForm.jsx`.

### Backend Improvement (Task 3)

**Problem identified:** the registration endpoint (`POST /api/register`) had no duplicate-registration check — the same email could register for the same event unlimited times, and no check existed for a nonexistent or already-full event.

**Fix:** `backend/src/routes/registrations.js` now checks existing registrations for a matching (case-insensitive) email + eventId pair before accepting a new one, returning `409 Conflict` if found. It also validates the event exists (`404`) and isn't already full (`409`). On successful registration, the event's `registeredCount` in the shared in-memory `events.json` data is incremented, keeping capacity numbers accurate — this was the root cause behind the stale UI count in improvement #1 above.

**Testing:** verified manually via the running app (registering twice with the same email correctly returns an error) and covered with a new automated test (`backend/tests/registrations.test.js`) asserting a `409` on duplicate submission.

### Docker (Task 4)

`backend/Dockerfile` and `frontend/Dockerfile` containerize both services; `docker-compose.yml` at the project root runs them together (backend on port 5000, frontend on port 8080 via nginx).

**Note on local testing:** Docker Desktop could not run on the development machine due to a BIOS-level virtualization restriction (Docker reported "Virtualization support not detected"). As a result, the Dockerfiles were not run locally. They were instead validated through the CI pipeline below, which builds both images on GitHub's cloud runners (which support Docker natively) — both builds pass successfully on every push.

### CI (Task 5)

`.github/workflows/ci.yml` runs on every push and pull request:
* `backend` job: installs dependencies, runs the Jest test suite
* `frontend` job: installs dependencies, builds the Vite app
* `docker-build` job: builds both the backend and frontend Docker images

All three jobs currently pass. This workflow is also what validates the Dockerfiles (see note above).

### CD & Deployment (Task 6 & 7)

Both services are deployed on Render, connected directly to this fork's `feat/challenge-submission` branch for automatic redeploys on push:

* **Backend (live):** https://gdg-oss-48h-challenge.onrender.com
* **Frontend (live):** https://gdg-eventhub-frontend.onrender.com

The frontend's `VITE_API_URL` environment variable is set in Render to point at the live backend URL. Note: Render's free tier spins down idle services, so the first request after inactivity may take 30–60 seconds to respond.

### Security (Task 8)

* No secrets, credentials, or API keys were committed at any point — verified by scanning the full commit history (`git log --all -p`) for common secret patterns.
* `.env` is git-ignored (`.env.example` is the only committed template).
* All deployment configuration (e.g. `VITE_API_URL`) is set directly in Render's environment variable UI, not hardcoded in source.

### Testing (Task 9)

All pre-existing backend tests (7) were preserved and pass unchanged. One new test was added (`backend/tests/registrations.test.js`) covering the duplicate-registration fix: it registers once (expects `201`), then registers again with the same email/eventId (expects `409`). Total: 8 passing tests, verified both locally and in CI.

### AI Usage Disclosure

AI (Claude) was used throughout this challenge for: debugging environment setup issues (Node/npm PATH, PowerShell execution policy, Docker virtualization errors), identifying the root cause of the stale registration-count bug, drafting the duplicate-registration backend logic and its ARIA accessibility fix, writing the Dockerfiles/docker-compose.yml/CI workflow, and structuring this documentation. All suggested code was reviewed, manually tested against the running application (both locally and after deployment), and I can explain the reasoning behind each change.
---
## Security

Do not commit secrets, credentials, API keys, passwords, cloud credentials or private keys. 

For full security guidelines for this challenge, see: [SECURITY.md](SECURITY.md)

---

## Challenge

For the complete task instructions and evaluation requirements, see:
[CHALLENGE.md](CHALLENGE.md)
