<div align="center">

# FairShare — Dynamic Split-Bill Settlement Optimizer

**Clear splits. Organized balances. Minimal settlement transfers.**

[![React](https://img.shields.io/badge/React-19.3-12664f?style=for-the-badge&logo=react&logoColor=white)](./FE)
[![Vite](https://img.shields.io/badge/Vite-8.4-2fa37c?style=for-the-badge&logo=vite&logoColor=white)](./FE)
[![Express](https://img.shields.io/badge/Express-5.3-0f3d30?style=for-the-badge&logo=express&logoColor=white)](./CE2)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-1b5e4a?style=for-the-badge&logo=mongodb&logoColor=white)](./CE2)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-v4-2fa37c?style=for-the-badge&logo=tailwindcss&logoColor=white)](./FE)
[![Auth](https://img.shields.io/badge/Auth-JWT_%2B_bcryptjs-12664f?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](./CE2)

[![Live App](https://img.shields.io/badge/Live_App-Vercel-12664f?style=for-the-badge&logo=vercel&logoColor=white)](https://fair-share-rho-one.vercel.app/)
[![Live API](https://img.shields.io/badge/Backend_API-Render-0f3d30?style=for-the-badge&logo=render&logoColor=white)](https://fairshare-backend-orkq.onrender.com)

[Live Deployment](#live-deployment) • [Overview](#overview) • [Live Screenshots](#live-app-showcase) • [Features](#key-features) • [Charts & Algorithm](#greedy-settlement-algorithm--charts) • [Architecture](#system-architecture) • [API](#rest-api-reference) • [Run Locally](#run-locally)

</div>

---

## Live Deployment

| Service | Platform | Live URL |
| --- | --- | --- |
| **Frontend Web App (`FE/`)** | Vercel | [**`https://fair-share-rho-one.vercel.app/`**](https://fair-share-rho-one.vercel.app/) |
| **Backend REST API (`CE2/`)** | Render | [`https://fairshare-backend-orkq.onrender.com`](https://fairshare-backend-orkq.onrender.com) ([Health Check](https://fairshare-backend-orkq.onrender.com/api/health)) |

---

## Overview

**FairShare** is a full-stack MERN group expense tracker and debt-settlement optimizer. It records shared expenses, computes exact net balances in **integer paise** (`1 INR = 100 paise`) to prevent floating-point drift, and reduces debt settlement to at most `n - 1` practical payments using an `O(n log n)` **greedy max-debtor / max-creditor matching algorithm**.

| Module / Folder | Role | Stack | Storage / API |
| --- | --- | --- | --- |
| [`CE1/`](./CE1) | Phase 1 Prototype | HTML5, CSS3, ES6 JS | `localStorage` & `sessionStorage` (offline) |
| [`CE2/`](./CE2) | MVC Backend API | Node.js, Express 5, Mongoose 9 | MongoDB + JWT Auth |
| [`FE/`](./FE) | Final React Frontend | React 19, Vite 8, Router 7, Axios, Tailwind v4 | Connects to `CE2/` REST API |
| [`docs/`](./docs) | Documentation Media | Static PNG / JPG captures | Showcase screenshots embedded in `README` |

---

## Live App Showcase

| Landing Page & Interactive Demo (`/`) | Multi-Group Dashboard (`/dashboard`) |
| :---: | :---: |
| ![FairShare Landing Page](./docs/screenshots/01-landing.jpg) | ![FairShare Dashboard](./docs/screenshots/02-dashboard.jpg) |

| Expense Ledger with Split Modes (`/ledger`) | Diverging Member Balances (`/balances`) |
| :---: | :---: |
| ![FairShare Expense Ledger](./docs/screenshots/03-ledger.jpg) | ![FairShare Member Balances](./docs/screenshots/04-balances.jpg) |

| Greedy Settlement Plan (`/settlement`) | Manual Payments & Undo History (`/settlement`) |
| :---: | :---: |
| ![FairShare Settlement Plan](./docs/screenshots/05-settlement-plan.jpg) | ![FairShare Payment History](./docs/screenshots/06-settlement-history.jpg) |

---

## Key Features

- **JWT Auth & Protected Routes:** `bcryptjs` (cost `12`) password hashing, 1-day JWT tokens, React `ProtectedRoute`, and Axios Bearer interceptor.
- **Multi-Group Workspaces:** Creator auto-added on group creation, comma-separated batch member additions (max 24 chars, case-insensitive deduplication), and guarded deletions.
- **Three Precision Split Modes:**
  - **Equal** — integer paise division with `+1` paisa remainder distribution.
  - **Exact (`₹`)** — enforces exact paise match against bill total.
  - **Percentage (`%`)** — enforces `100%` sum with cumulative proportional rounding.
- **Expense Ledger:** Expandable per-member share breakdowns, inline edit, and delete.
- **Visual Balances & Greedy Optimizer:** Diverging green/amber balance bars, minimal `O(n log n)` transfer slips, **Mark as paid**, partial payment recording, and **Undo** history.
- **Interactive Landing Demo:** Live 3-person split calculator on `/` prior to sign-up.

<details>
<summary><strong>Click to compare Split Mode rounding & validation rules</strong></summary>

| Split Mode | Rounding Logic | Validation Enforced |
| --- | --- | --- |
| **Equal** | `Math.floor(totalPaise / n)` + `+1` paisa to first `remainder` members | Amount `> 0`, at least `1` selected member |
| **Exact (`₹`)** | Integer `toPaise()` conversion (up to 2 decimals) | Sum of shares `===` total bill paise |
| **Percentage (`%`)** | `Math.round(total * runningPct / 10000) - allocated` | Total `%` strictly `=== 100.00%` |

</details>

---

## End-to-End User Flow

```mermaid
flowchart LR
    A["Landing + Live Demo (/)"] --> B["Auth (/login, /register)"]
    B --> C["Dashboard (/dashboard)"]
    C --> D["Group Hub (/groups/:id)"]
    D --> E["Members (/members)"]
    D --> F["Add/Edit Expense (/expense)"]
    F --> G["Ledger (/ledger)"]
    G --> H["Balances (/balances)"]
    H --> I["Settlement (/settlement)"]
```

---

## Greedy Settlement Algorithm & Charts

### Optimizer Steps (`FE/src/utils/calculations.js`)

- **Step 1:** Initialize every group member's balance to `0` paise.
- **Step 2:** Credit each expense's `paidBy` (`+amount`) and debit each participant (`-shareAmount`).
- **Step 3:** Apply confirmed settlements (`from += amount`, `to -= amount`).
- **Step 4:** Partition into **Debtors** (`< 0`) and **Creditors** (`> 0`), sorted descending (`O(n log n)`).
- **Step 5:** Two-pointer match `min(debtor, creditor)` until all balances reach `0` (`<= n - 1` transfers).

```mermaid
flowchart TD
    Start["Members + Expenses + Settlements"] --> Paise["Convert INR to Integer Paise"]
    Paise --> Net["Compute Net Balance per Member"]
    Net --> Split["Split Debtors (< 0) & Creditors (> 0)"]
    Split --> Sort["Sort Both Lists Descending"]
    Sort --> Loop{"Pairs Remaining?"}
    Loop -- "Yes" --> Match["Create Transfer: min(debtor, creditor)"]
    Match --> Advance["Update Balances & Advance Zeroed Pointer"]
    Advance --> Loop
    Loop -- "No" --> Done["Return Optimal Plan (at most n - 1 transfers)"]
```

### Worked Example — `Manali Trip 2026` (Matches Live Screenshots)

Four members (`Karan Goyal`, `Aarav`, `Priya`, `Kabir`) logged **₹13,800.00** across 4 bills and recorded 1 partial settlement (`Karan Goyal → Aarav` **₹600.00**):

```mermaid
pie showData
    title "Manali Trip 2026 — Expense Breakdown (Total: INR 13,800)"
    "Himalayan Resort Stay - Equal (Aarav paid)" : 6000
    "River Rafting & Gear - Exact for 3 (Priya paid)" : 4200
    "Highway Fuel & Tolls - Equal (Aarav paid)" : 2000
    "Old Manali Cafe - 25% Split (Karan paid)" : 1600
```

```mermaid
xychart-beta
    title "Net Member Balances After Partial Payment (Outstanding: INR 5,400)"
    x-axis ["Aarav", "Priya", "Karan Goyal", "Kabir"]
    y-axis "Net Balance (INR)" -4500 --> 5500
    bar [5000, 400, -1600, -3800]
```

| Metric | Naive Pairwise Debts | FairShare Greedy Optimizer |
| --- | --- | --- |
| **Transfers Needed** | Up to **11** bill-by-bill repayments | **3** consolidated transfers (`n - 1`) |
| **Optimal Plan** | Overlapping cross-transfers across 4 bills | `1.` Kabir → Aarav **₹3,800.00**<br>`2.` Karan Goyal → Aarav **₹1,200.00**<br>`3.` Karan Goyal → Priya **₹400.00** |

---

## System Architecture

```mermaid
flowchart TB
    Browser["Browser Client"]

    subgraph Frontends["Frontend Clients"]
        FE["React 19 SPA (FE/ :5173)"]
        CE1["Offline Prototype (CE1/)"]
    end

    Browser --> FE
    Browser --> CE1
    CE1 --> Storage["localStorage + sessionStorage"]

    subgraph API["Express 5 REST API (CE2/ :5000)"]
        Auth["/api/auth · /api/health"]
        Protect["JWT protect() Middleware"]
        Logic["Groups · Members · Expenses · Settlements"]
    end

    FE -->|"Axios + Bearer JWT"| Auth
    FE -->|"Axios + Bearer JWT"| Protect
    Protect --> Logic

    Auth --> DB[("MongoDB via Mongoose 9")]
    Logic --> DB
```

### Database Schema (Mongoose)

```mermaid
erDiagram
    USER ||--o{ GROUP : "createdBy"
    GROUP ||--o{ EXPENSE : "groupId"
    GROUP ||--o{ SETTLEMENT : "groupId"
    GROUP ||--o{ MEMBER : "groupId (schema)"

    USER {
        ObjectId _id
        string name "max 50"
        string email "unique, lowercase"
        string password "bcrypt hash"
    }
    GROUP {
        ObjectId _id
        string name
        string description
        ObjectId createdBy "ref User"
        string[] members "display names"
    }
    EXPENSE {
        ObjectId _id
        string groupId
        string description
        number amount "min 0.01"
        string paidBy
        string splitType "equal | exact | percentage"
        array participants "memberId + shareAmount"
    }
    SETTLEMENT {
        ObjectId _id
        string groupId
        string from
        string to
        number amount "min 0.01"
        date settledAt
    }
    MEMBER {
        ObjectId _id
        ObjectId groupId "ref Group"
        string name "max 24, unique"
    }
```

<details>
<summary><strong>Click to view Auth & Settlement Sequence Diagram + Full Repository Tree</strong></summary>

```mermaid
sequenceDiagram
    actor U as User
    participant R as React UI (FE/)
    participant A as Axios Interceptor
    participant E as Express API (CE2/)
    participant M as MongoDB

    U->>R: Log in (/login)
    R->>E: POST /api/auth/login
    E->>M: Verify bcrypt password
    M-->>E: User document
    E-->>R: 200 OK + JWT (1d)
    U->>R: Click "Mark as paid"
    R->>A: POST /api/settlements
    A->>E: Authorization: Bearer <token>
    E->>M: Save Settlement after ownership check
    M-->>E: 201 Created
    R->>R: Recompute balances & greedy slips
```

```text
FairShare/
├── CE1/                # Phase 1 standalone browser-only prototype (HTML/CSS/JS + localStorage)
├── CE2/                # Final MVC Express 5 + Mongoose 9 backend (config/, controllers/, middleware/, models/, routes/, server.js)
├── FE/                 # Final React 19 + Vite SPA (App.jsx, layouts/, pages/, services/, utils/calculations.js)
└── docs/               # Documentation assets (screenshots/ for README showcase)
```

</details>

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend (`FE/`)** | React `19.3`, Vite `8.4`, React Router `7.18`, Axios `1.22`, Tailwind CSS `4.3`, Lucide React `1.89` |
| **Backend (`CE2/`)** | Node.js, Express `5.3`, Mongoose `9.11`, `jsonwebtoken` `9.0`, `bcryptjs` `3.0`, `cors`, `dotenv` |
| **Prototype & Media (`CE1/`, `docs/`)** | HTML5, CSS3, Vanilla JS (`localStorage`), Mermaid Diagrams & UI Screenshots |
| **Database & Tooling** | MongoDB / MongoDB Atlas, ESLint `10.15`, Nodemon `3.1`, Git, GitHub |

---

## REST API Reference & React Routes

| Method | Endpoint (`/api/*`) | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` · `/protected-test` | Public / JWT | Backend health & JWT verification |
| `POST` | `/auth/register` · `/auth/login` | Public | Register user (`bcryptjs`) & obtain 1-day JWT |
| `GET / POST` | `/groups` | JWT | List creator's groups or create group (auto-adds creator) |
| `GET / PUT / DELETE` | `/groups/:id` | JWT | Read, update, or delete an owned group |
| `GET / POST` | `/members` | JWT | List members (`?groupId=`) or add member (`<= 24` chars) |
| `GET / PUT / DELETE` | `/members/:id` | JWT | Lookup (`?groupId=&name=`), rename, or remove member |
| `GET / POST` | `/expenses` | JWT | List expenses (`?groupId=`) or create split expense |
| `GET / PUT / DELETE` | `/expenses/:id` | JWT | Read, update, or delete expense |
| `GET / POST` | `/settlements` | JWT | List (`?groupId=`) or record payment (`from !== to`) |
| `DELETE` | `/settlements/:id` | JWT | Undo recorded settlement (`?groupId=`) |

<details>
<summary><strong>Click to view all 11 React Router pages (FE/src/App.jsx)</strong></summary>

| Route | Component | Access | Purpose |
| --- | --- | --- | --- |
| `/` | `Landing.jsx` | Public | Hero preview + interactive 3-person settlement demo |
| `/login` · `/register` | `AuthPage.jsx` | Public | Sliding login & registration forms |
| `/dashboard` | `Dashboard.jsx` | Protected | Spending summary, create/delete groups |
| `/profile` | `Profile.jsx` | Protected | Account details & logout |
| `/groups/:groupId` | `Group.jsx` | Protected | Group hub metrics, workspace tiles & member chips |
| `/groups/:groupId/members` | `Members.jsx` | Protected | Batch comma-separated add & guarded removal |
| `/groups/:groupId/expense/:expenseId?` | `Expense.jsx` | Protected | Create or edit expense (`equal`, `exact`, `percentage`) |
| `/groups/:groupId/ledger` | `Ledger.jsx` | Protected | Expense history, share breakdown, edit & delete |
| `/groups/:groupId/balances` | `Finances.jsx` | Protected | Horizontal diverging balance chart |
| `/groups/:groupId/settlement` | `Finances.jsx` | Protected | Greedy transfer slips, manual payment & undo |

</details>

---

## Run Locally

- **Prerequisites:** Node.js `v18+` and MongoDB (`mongodb://127.0.0.1:27017` or Atlas URI).
- **1. Start Backend (`CE2/`):**
  ```bash
  cd CE2
  npm ci
  # Create CE2/.env with: PORT=5000, MONGO_URL=..., MONGO_DB_NAME=fairshare_eval, JWT_SECRET=...
  node server.js
  ```
- **2. Start React Frontend (`FE/`):**
  ```bash
  cd FE
  npm ci
  # Create FE/.env with: VITE_API_URL=http://localhost:5000/api
  npm run dev
  ```
- **3. Open & Verify:** Visit `http://localhost:5173/` (Backend health: `http://localhost:5000/api/health`). Run `npm run lint` and `npm run build` inside `FE/` for verification.
- **CE1 Offline Prototype:** Open [`CE1/index.html`](./CE1/index.html) directly with Live Server or any static server (zero backend required; uses `localStorage`).

---

## Team

| Contributor | Focus Area |
| --- | --- |
| **Sameer** | Backend architecture, MongoDB integration, React `FE/` & `CE1/` setup |
| **Karan Goyal** | Dashboard UI, repository organization & full-stack enhancements |
| **Harman Arora** | Balance calculation, expense validation & responsive UI |
