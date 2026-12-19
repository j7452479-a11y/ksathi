# App Workflows — Kuber-Saathi

Simple visual map of how **Kuber-Saathi** works, how **Hindsight Cloud** makes it smarter every week, and how the 4-agent orchestra collaborates.

---

## 1. The Learning Loop (How Memory Makes It Smarter)

Every spend and every reaction teaches the agent something new — stored inside the user's isolated **Hindsight Cloud** bank (`kuber-saathi-user-123`).

```mermaid
flowchart LR
    U["User logs spend<br/>(Voice / Text / Modal)"] --> DS["DataScribe Agent<br/>(Groq Extraction)"]
    HS[("Hindsight Cloud<br/>kuber-saathi-user-123")] -. "recall merchant aliases" .-> DS
    DS -- "retain transaction" --> HS
    DS --> RA["RiskArchitect Agent<br/>(DDSB & Impulse Risk)"]
    RA -- "DDSB drop or Wants >= ₹400" --> CG["CoachGuardian Agent<br/>(Adaptive Hinglish Nudge)"]
    HS -. "recall + reflect<br/>triggers, tone, goals" .-> CG
    CG --> FB{"User Reaction"}
    FB -- "Followed / Delayed / Ignored" --> NW["Update nudgeWeight<br/>+ Retain outcome"]
    NW -- "retain feedback" --> HS
    RA -- "DDSB >= 15 days" --> WG["WealthGrowth Agent<br/>(Digital Gold / Liquid Fund)"]
    HS -. "recall risk preference" .-> WG
```

---

## 2. Before vs. After (60-Second Memory Demo)

Same transaction, same LLM (`openai/gpt-oss-120b`), completely different result when **Hindsight Cloud** is turned on.

```mermaid
sequenceDiagram
    actor User as Judge / User
    participant UI as Memory Lab (/memory)
    participant API as Express Backend
    participant HS as Hindsight Cloud
    participant LLM as Groq (gpt-oss-120b)

    User->>UI: Pick "11:15 PM Zomato ₹720" & click Run
    UI->>API: POST /api/memory/compare

    par Without Memory (Stateless)
        API->>LLM: Raw spend only (0 memories)
        LLM-->>API: Generic tip ("Set a budget...")
    and With Hindsight Memory (Stateful)
        API->>HS: recall("Zomato late-night tone preference")
        API->>HS: reflect("Best tone & goal anchor?")
        HS-->>API: Past triggers, ignored strict warnings, goals
        API->>LLM: Spend + Recalled Memories + Reflection
        LLM-->>API: Adaptive Hinglish nudge tied to real history
    end

    API-->>UI: Side-by-side result + proof memories
    User->>UI: Click Followed / Delayed / Ignored
    UI->>API: POST /api/agent/feedback
    API->>HS: retain("Nudge outcome: Followed")
```

---

## 3. Agent Orchestra & Data Flow

```mermaid
flowchart TD
    subgraph FE["Frontend (React + Vite)"]
        D["Dashboard (/)"]
        M["Memory Lab (/memory)"]
        C["Saathi Coach Chat"]
        A["Analysis (/analysis)"]
        G["Goals (/goals)"]
    end

    subgraph BE["Backend (Express + TypeScript)"]
        API["REST API + SSE (/api/agent/events)"]
        DS["DataScribe"]
        RA["RiskArchitect"]
        CG["CoachGuardian"]
        WG["WealthGrowth"]
    end

    subgraph CLOUD["Cloud Services"]
        HS[("Hindsight Cloud<br/>retain / recall / reflect")]
        GQ["Groq LLM<br/>gpt-oss-120b / 20b fallback"]
        FS[("Firebase Firestore<br/>(in-memory fallback)")]
    end

    FE <--> API
    API --> DS --> RA
    RA --> CG
    RA --> WG
    DS & CG & WG <--> HS
    DS & CG & API <--> GQ
    API <--> FS
```

---

## 4. Pre-Spend Intervention Decision Flow

```mermaid
flowchart TD
    S["Pending Spend<br/>(Amount, Merchant, Category)"] --> CB{"Circuit Breaker?<br/>(Gambling / Alcohol)"}
    CB -- Yes --> BLK["BLOCK immediately"]
    CB -- No --> CHK{"Wants category AND<br/>(DDSB < 35 or Amount >= ₹400)?"}
    CHK -- No --> ALW["ALLOW silently"]
    CHK -- Yes --> REC["Hindsight recall()<br/>Triggers, tone & past outcomes"]
    REC --> GEN["Groq generates 2-line Hinglish nudge<br/>anchored to top goal"]
    GEN --> SG{"Word-boundary<br/>Safety Gate"}
    SG -- Pass --> SHOW["Show nudge +<br/>Followed / Delayed / Ignored buttons"]
    SG -- Soften --> SAFE["Show safe goal-anchored reminder"]
    SAFE --> SHOW
```
