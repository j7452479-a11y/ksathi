<div align="center">

# Kuber-Saathi

**An AI financial coach that remembers how *you* spend — and adapts every nudge over time.**

Built for the **AI Agents That Learn Using Hindsight** Hackathon

![Hindsight Cloud](https://img.shields.io/badge/Memory-Hindsight%20Cloud-4f46e5?style=for-the-badge)
![Groq LLM](https://img.shields.io/badge/LLM-Groq%20gpt--oss--120b-10b981?style=for-the-badge)
![React + Vite](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-2563eb?style=for-the-badge)
![Express + TypeScript](https://img.shields.io/badge/Backend-Express%20%2B%20TS-0f172a?style=for-the-badge)

</div>

---

## The Intention (Why This Exists)

Most budgeting apps and chatbots are **stateless** — they log your expenses and repeat the same forgettable line: *"Set a budget and spend less."*

Real overspending is **behavioral**:
- **Specific triggers** — late-night Zomato after stressful calls, payday weekend flash sales, weekday snack habits.
- **Tone matters** — strict guilt-tripping warnings get ignored; warm, goal-anchored Hinglish reminders actually make users pause.
- **Personal labels** — *"Mummy Meds"* means essential family health care, never discretionary shopping.

**Kuber-Saathi's goal** is simple: act as a **financial conscience with persistent memory** that learns your habits, remembers what worked (and what didn't), and protects your **Crisis Days Covered (DDSB)** safety buffer.

| Stage | What the Agent Says |
|---|---|
| **Day 1 (No Memory)** | *"Late-night food orders add up quickly. Try setting a modest budget."* |
| **Week 1 (Early Memory)** | Knows your goals (**Emergency Fund**, **Credit Card Debt**) and merchant aliases (*"Mummy Meds"* → Health/Needs). |
| **Week 4 (Hindsight Memory)** | Recognizes the exact stressful-call Zomato trigger, recalls that strict warnings failed while dal-khichdi goal-anchoring worked, and learns from every **Followed / Delayed / Ignored** tap. |

---

## App Screenshots

### Before vs. After: Hindsight Memory in Action (`/memory`)
*Same transaction, same Groq model — stateless generic tip on the left vs. memory-grounded Hinglish intervention + Hindsight Reflect synthesis on the right.*

![Memory Lab Before vs After](docs/screenshots/02-memory-lab-comparison.png)

### Dashboard & Live Saathi Coach

| Dashboard (DDSB Dial, Goals, Spending Mix) | Saathi Coach Chat (Live Memory Recall & Tools) |
|---|---|
| ![Dashboard](docs/screenshots/01-dashboard.png) | ![Saathi Coach Chat](docs/screenshots/04-saathi-coach-chat.png) |

### Memory Bank Inspector & Spending Analysis

| Retain / Recall / Reflect + Stored Memory Bank | Spending Analysis |
|---|---|
| ![Memory Bank](docs/screenshots/03-memory-lab-bank.png) | ![Spending Analysis](docs/screenshots/05-spending-analysis.png) |

### Development Workspace (Band AI Desktop)
*Built and coordinated using Band AI desktop (`k(sathi` room with `Express Lead`, `Express Author`, and `Express Reviewer`).*

![Band AI Desktop Workspace](docs/screenshots/band-ai-workspace.png)

---

## How It Works (Simple Workflow)

```mermaid
flowchart LR
    U["Spend Logged<br/>(Voice / Text / Modal)"] --> DS["DataScribe<br/>(Extract + Aliases)"]
    HS[("Hindsight Cloud<br/>kuber-saathi-user-123")] -. "recall aliases" .-> DS
    DS -- "retain transaction" --> HS
    DS --> RA["RiskArchitect<br/>(DDSB & Risk)"]
    RA --> CG["CoachGuardian<br/>(Adaptive Hinglish Nudge)"]
    HS -. "recall + reflect" .-> CG
    CG --> FB{"Followed / Delayed / Ignored"}
    FB -- "retain outcome" --> HS
```

> See all 4 visual workflows (Learning Loop, Before vs. After Sequence, Agent Orchestra Architecture, and Circuit Breaker Decision Flow) in **[docs/WORKFLOWS.md](docs/WORKFLOWS.md)**.  
> Automated CI checks live in **[.github/workflows/ci.yml](.github/workflows/ci.yml)**.

---

## How Hindsight Cloud Is Used

Each user gets an isolated memory bank (`kuber-saathi-user-123`) configured with custom `retainMission`, `observationsMission`, and `reflectMission`:

| Verb | Where It Fires |
|---|---|
| **`retain` / `retainBatch`** | Logs every transaction, merchant alias rule, user tone preference, and nudge outcome (`Followed` / `Delayed` / `Ignored`). |
| **`recall`** | Fetches relevant memories before `DataScribe` categorizes, before `CoachGuardian` nudges, before `WealthGrowth` suggests investments, and inside `Saathi Coach` chat. |
| **`reflect`** | Synthesizes weeks of facts into concise trigger/tone insights (displayed directly in Memory Lab and fed into `CoachGuardian`). |

---

## 60-Second Demo Script

1. Open **`/memory` (Memory Lab)** and confirm **Hindsight Cloud: CONNECTED** (`60+` consolidated memories).
2. Click **Run Before vs. After** on *11:15 PM Zomato (₹720)* — compare the generic tip vs. the personalized Hinglish nudge grounded in past episodes.
3. Click **Followed / Delayed / Ignored** to close the learning loop — the outcome is retained into Hindsight Cloud live.
4. Open **Saathi Coach** (bottom-right) and ask *"What triggers my late-night spending?"* or say *"Remember: BigBasket counts as essential Groceries."*
5. Switch to **Dashboard (`/`)** and log *"Paid 450 at Mummy Meds"* — `DataScribe` recalls the alias and categorizes it as **Health / Needs** automatically.

---

## Quick Start

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env      # add HINDSIGHT_API_KEY & GROQ_API_KEY
npm run seed:hindsight    # seeds 12 realistic 4-week episodic memories
npm run dev               # runs on http://localhost:3001

# 2. Frontend (new terminal at repo root)
npm install
npm run dev               # runs on http://localhost:5173
```

*(Optional)* Mount a Firebase Admin SDK key at `backend/secrets/firebase-adminsdk.json` and run `npm run seed:db` to sync Firestore; without it, `profileService` automatically uses an in-memory fallback.

---

## Key API Endpoints

| Endpoint | Purpose |
|---|---|
| `GET /api/health` | Status for Express, Groq, Hindsight Cloud, and Firestore |
| `POST /api/memory/compare` | Side-by-side stateless vs. Hindsight-grounded comparison |
| `POST /api/memory/retain` · `recall` · `reflect` | Direct Hindsight Cloud operations |
| `GET /api/memory/list` · `POST /api/memory/seed` | Browse bank memories & seed 4-week Aditi dataset |
| `POST /api/agent/process-text` | `DataScribe` extraction (recalls aliases + retains tx) |
| `POST /api/agent/chat` | Tool-calling coach chat (`recall_memories`, `retain_memory`, `reflect_on_habits`) |
| `POST /api/evaluate-spend` | Pre-spend intervention with circuit breaker & Hindsight recall |
| `POST /api/agent/feedback` | Retains `Followed` / `Delayed` / `Ignored` & recalibrates `nudgeWeight` |
| `GET /api/agent/events` | Real-time SSE event stream |

---

## Deployment

- **Frontend (`/` → Vercel):** Configured with [vercel.json](vercel.json) (Vite SPA rewrite). Set `VITE_API_URL=https://<your-backend-url>`.
- **Backend (`/backend` → Render / Railway / Fly.io):** Configured with [render.yaml](render.yaml) and [backend/Dockerfile](backend/Dockerfile) so persistent SSE stays open. Set `HINDSIGHT_API_URL`, `HINDSIGHT_API_KEY`, `GROQ_API_KEY`, `GROQ_MODEL`, and `PORT` in the host's environment settings.
- **Security:** Never commit `.env` or `firebase-adminsdk.json`. `.gitignore` excludes all secret files.
