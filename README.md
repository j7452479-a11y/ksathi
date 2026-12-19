# Kuber-Saathi — Memory-Powered Financial Coach

> Built for the **AI Agents That Learn Using Hindsight** Hackathon.  
> Powered by **Hindsight Cloud** (persistent episodic memory: `retain`, `recall`, `reflect`), **Groq** (`openai/gpt-oss-120b` with tool-calling error handling & fallback), **React + Vite**, **Express + TypeScript**, and optional **Firebase Firestore**.

---

## Intention & Problem Statement

Most budgeting apps and AI finance chatbots are **stateless**. They record transactions in a table, then repeat the same generic advice every time you overspend: *"Set a budget and cook at home."*

That fails in the real world because **overspending is behavioral, not just mathematical**:
- People overspend due to **specific recurring triggers** (late-night orders after stressful calls, payday weekend flash sales, afternoon snack habits).
- People react differently to **coaching tone** (strict guilt-tripping warnings make some users ignore notifications entirely, while short Hinglish reminders tied to a personal goal actually make them pause).
- People use **personal merchant labels** (*"Mummy Meds"* means essential family health care, never discretionary shopping).

**Kuber-Saathi's intention** is to replace forgetful expense trackers with a **financial conscience that learns you over time** — remembering your triggers, respecting your preferred tone, adapting from whether you followed or ignored past nudges, and protecting your **Crisis Days Covered (DDSB)** safety runway.

### The Learning Curve (Why Memory Is Central)
- **Interaction 1 (Stateless / No Memory):** *"Try setting a modest budget for late-night meals and stick to it."*
- **Interaction 5 (Early Memory):** Remembers your top goals (**Emergency Fund**, **Credit Card Debt**) and learned merchant aliases (*"Mummy Meds"* → Health/Needs).
- **Interaction 20 (Mature Hindsight Memory):** Recognizes the exact trigger (*late-night Zomato after a stressful work call*), remembers that *strict warnings failed* while *goal-anchored Hinglish worked* (e.g., delaying ₹850 Zomato for ₹220 dal-khichdi), and calibrates interventions from past `Followed` / `Delayed` / `Ignored` feedback.

---

## Why Hindsight Memory Is the Star

Stateless finance bots give everyone the same generic line (*"Try to spend less on food delivery"*).  
**Kuber-Saathi remembers how *you* behave over weeks** and adapts every intervention:

| Capability | Hindsight Verb | How Kuber-Saathi Uses It |
|---|---|---|
| **Store episodes & corrections** | `retain` / `retainBatch` | Saves logged transactions, merchant aliases (e.g., *"Mummy Meds"* → Health/Needs), explicit tone preferences, spending triggers, and nudge reactions (`Followed` / `Delayed` / `Ignored`). |
| **Retrieve relevant context** | `recall` | Before `DataScribe` categorizes, before `CoachGuardian` nudges, before `WealthGrowth` suggests a saving option, and inside `Saathi Coach` chat. |
| **Synthesize evolving habits** | `reflect` | Reasons across weeks of history to identify what triggers late-night/payday impulse spending and which coaching style + goal anchor actually works. |

Each user gets an isolated memory bank (`kuber-saathi-user-123` by default), configured with domain-specific `retainMission`, `observationsMission`, and `reflectMission`.

---

## Architecture

```text
React + Vite Frontend (:5173)
  ├── Dashboard (DDSB Safety Dial, Goals, Spending Mix, Live Nudge Feedback)
  ├── Memory Lab (/memory) — 60-Second Before vs. After Demo + Memory Inspector
  └── Saathi Coach Chat Overlay (Groq tool-calling + live Hindsight recall/retain/reflect badges)
          │  REST + SSE (/api/agent/events)
          ▼
Express + TypeScript Backend (:3001)
  ├── DataScribe Agent    → recalls merchant aliases → Groq JSON extraction → retains tx
  ├── RiskArchitect Agent → computes DDSB & Impulse Probability (Pi) → emits SSE + Risk Alerts
  ├── CoachGuardian Agent → recalls + reflects via Hindsight → adaptive Hinglish nudge + word-boundary safety gate
  ├── WealthGrowth Agent  → recalls investment preference → conservative round-up suggestion
  ├── hindsightService    → @vectorize-io/hindsight-client (Hindsight Cloud)
  ├── groqService         → Groq API (openai/gpt-oss-120b, fallback openai/gpt-oss-20b, tool-call error handling)
  └── profileService      → Firestore (optional) with unified in-memory fallback
```

---

## Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Fill in `backend/.env`:
- `HINDSIGHT_API_URL=https://api.hindsight.vectorize.io`
- `HINDSIGHT_API_KEY=<your hsk_... key>`
- `GROQ_API_KEY=<your gsk_... key>`
- *(Optional)* Place your Firebase Admin SDK key at `backend/secrets/firebase-adminsdk.json` or set `GOOGLE_APPLICATION_CREDENTIALS`. Do **not** commit secrets.

### 2. Seed Realistic 4-Week Demo Memory
```bash
cd backend
npm run seed:hindsight
```
This populates bank `kuber-saathi-user-123` with 12 realistic episodic memories for **Aditi Sharma** (late-night Zomato stress orders, ignored strict warnings vs. followed goal-anchored Hinglish nudges, payday Myntra spike, coffee streak wins, merchant aliases, and Emergency Fund / Debt goals).

*(Optional: `npm run seed:db` seeds the matching unified profile to Firestore.)*

### 3. Run Backend & Frontend
```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2 (repo root)
npm install
npm run dev
```

---

## 60-Second Hackathon Demo Flow

1. Open **`/memory` (Memory Lab)** from the sidebar (or click **Before vs. After Demo** on the Dashboard).
2. Confirm **Hindsight Cloud: CONNECTED** and seeded memories are listed under `kuber-saathi-user-123`.
3. Select **11:15 PM Zomato (₹720)** or **Payday Myntra Sale (₹3,499)** and click **Run Before vs. After**.
   - **Left:** Generic stateless advice (`0 memories used`).
   - **Right:** Adaptive Hinglish nudge grounded in recalled episodes + Hindsight `reflect` synthesis.
4. Click **Followed / Delayed / Ignored** to close the learning loop — Kuber-Saathi updates `nudgeWeight` and retains the outcome straight into Hindsight Cloud.
5. Open **Saathi Coach** (bottom-right chat) and say: *"Remember: BigBasket counts as essential groceries"* — watch the `retain_memory` tool badge fire live and appear in Memory Lab!

---

## Key Backend API Endpoints

| Endpoint | Purpose |
|---|---|
| `GET /health` & `GET /api/health` | Status for Express, Groq, Hindsight Cloud, and Firestore |
| `GET /api/profile/:userId` | Unified user profile (`liquidSavings`, `shortTermDebt`, `avgDailyEssential`, `goals`, `spendingMix`) |
| `POST /api/evaluate-spend` | Pre-spend intervention using Hindsight `recall` + Groq + DDSB circuit breaker |
| `POST /api/agent/process-text` | `DataScribe` extraction (recalls merchant aliases, retains new transaction) |
| `POST /api/agent/chat` | Tool-calling coach chat (`recall_memories`, `retain_memory`, `reflect_on_habits`) |
| `POST /api/agent/feedback` | Records `Followed` / `Delayed` / `Ignored` reaction into Hindsight & recalibrates `nudgeWeight` |
| `POST /api/agent/test-risk` | Triggers `CoachGuardian` nudge generation for demo testing |
| `GET /api/memory/status` | Hindsight Cloud connectivity + bank memory count |
| `GET /api/memory/list` | Lists/filters stored memories in Hindsight Cloud |
| `POST /api/memory/retain` | Stores a new fact/preference/rule in Hindsight |
| `POST /api/memory/recall` | Runs a natural-language recall query |
| `POST /api/memory/reflect` | Runs Hindsight `reflect` synthesis |
| `POST /api/memory/compare` | Runs stateless vs. Hindsight-backed comparison on the same spend |
| `POST /api/memory/seed` | Seeds the 4-week Aditi Sharma dataset into Hindsight |
| `GET /api/agent/events` | SSE stream (`TRANSACTION_PROCESSED`, `DDSB_UPDATED`, `RISK_ALERT`, `AGENT_NUDGE`, `GROWTH_OPPORTUNITY`, `MEMORY_UPDATED`) |

---

## Deployment (Vercel Frontend + Render Backend)

- **Frontend (`/` → Vercel):** Configured via [vercel.json](vercel.json) (`vite`, output `dist/`, SPA rewrite for `/memory` and other routes). Set environment variable:
  - `VITE_API_URL=https://<your-backend-url>`
- **Backend (`/backend` → Render / Railway / Fly.io):** Configured via [render.yaml](render.yaml) and [backend/Dockerfile](backend/Dockerfile) so persistent SSE (`/api/agent/events`) stays open. Set environment variables:
  - `PORT=3001`
  - `HINDSIGHT_API_URL=https://api.hindsight.vectorize.io`
  - `HINDSIGHT_API_KEY=<your hsk_... key>`
  - `HINDSIGHT_BANK_PREFIX=kuber-saathi`
  - `GROQ_API_KEY=<your gsk_... key>`
  - `GROQ_MODEL=openai/gpt-oss-120b`
  - *(Optional)* Mount `firebase-adminsdk.json` as a secret file and set `GOOGLE_APPLICATION_CREDENTIALS`; without it, `profileService` uses an automatic in-memory fallback.

---

## Notes
- `backend/prisma/schema.prisma` is a legacy draft from an earlier Postgres experiment; active persistence uses **Hindsight Cloud** (agent memory) and **Firebase Firestore** (optional app profile store with in-memory fallback).
- Required external hackathon checklist: download/use **Band AI desktop** (`https://www.band.ai`), record your demo video, and submit the content deliverables.
- If `backend/.env` or `firebase-adminsdk.json` were ever pushed to a remote repository previously, **rotate those credentials** before making the repo public.
