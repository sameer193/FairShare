<div align="center">

# FairShare — Dynamic Split-Bill Settlement Optimizer

**Clear splits. Organized balances. Minimal settlement transfers.**

[![React](https://img.shields.io/badge/React-19.3-12664f?style=for-the-badge&logo=react&logoColor=white)](./FE)
[![Vite](https://img.shields.io/badge/Vite-8.4-2fa37c?style=for-the-badge&logo=vite&logoColor=white)](./FE)
[![Express](https://img.shields.io/badge/Express-5.3-0f3d30?style=for-the-badge&logo=express&logoColor=white)](./CE2)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-1b5e4a?style=for-the-badge&logo=mongodb&logoColor=white)](./CE2)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-v4-2fa37c?style=for-the-badge&logo=tailwindcss&logoColor=white)](./FE)
[![Auth](https://img.shields.io/badge/Auth-JWT_%2B_bcryptjs-12664f?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](./CE2)

[Overview](#overview) • [Features](#key-features) • [Charts & Algorithm](#greedy-settlement-algorithm--visual-charts) • [Architecture](#system-architecture) • [API Reference](#rest-api-overview) • [Run Locally](#how-to-run-locally)

</div>

---

## Overview

**FairShare** is a full-stack MERN group expense management and debt-settlement optimizer. Instead of letting shared trips, dinners, and household bills turn into messy back-and-forth transfers, FairShare tracks who paid, calculates exact member balances in **integer paise** (`1 INR = 100 paise`) to prevent floating-point drift, and reduces debt settlement to at most `n - 1` practical payments using an `O(n log n)` **greedy max-debtor / max-creditor matching algorithm**.

This repository preserves all three development phases of the project so anyone exploring it can compare the standalone browser prototype, the original multi-page vanilla implementation, and the final React + MVC Express architecture:

| Edition | Folders | Frontend Stack | Persistence / Backend | Purpose |
| --- | --- | --- | --- | --- |
| **Phase 1 Prototype** | [`CE1/`](./CE1) | Vanilla HTML5, CSS3, ES6 JS | Browser `localStorage` & `sessionStorage` | Zero-server academic prototype |
| **Phase 2 Full-Stack** | [`frontend/`](./frontend) + [`backend/`](./backend) | Multi-page HTML5, CSS3, Vanilla JS | Express 5 REST API + MongoDB | Original full-stack deployment |
| **Final Evaluation** | [`FE/`](./FE) + [`CE2/`](./CE2) | React 19, Vite 8, React Router 7, Axios, Tailwind v4 | MVC Express 5 REST API + MongoDB | Recommended production-structured SPA |

---

## Key Features

- **JWT Authentication & Protected Workspaces:**
  - Account registration and login secured with `bcryptjs` (salt rounds: `12`) and `jsonwebtoken` (`1d` token expiry).
  - Client-side `ProtectedRoute` guard and Axios Bearer token interceptor in [`FE/src/services/api.js`](./FE/src/services/api.js).
- **Group & Member Management:**
  - Group creators are automatically prepended to `Group.members` on creation.
  - Supports single or **comma-separated batch member additions** (e.g., `Aarav, Priya, Kabir`) with case-insensitive deduplication and a 24-character name limit.
  - Guarded deletion prevents deleting groups or removing members who appear in recorded expenses or settlements.
- **Three Precision Bill-Splitting Modes:**
  - **Equal Split:** Divides integer paise evenly and distributes remainder paise (`1` paisa each) cleanly so totals always match to the penny.
  - **Exact (`₹`) Split:** Validates that custom per-member shares sum strictly to the total bill amount.
  - **Percentage (`%`) Split:** Validates `100%` total allocation and uses cumulative proportional rounding for zero-drift rupee totals.
- **Interactive Expense Ledger:**
  - Chronological receipt-style expense cards with expandable **Individual shares** breakdowns, inline editing (`/groups/:groupId/expense/:expenseId`), and deletion.
- **Visual Balances & Greedy Settlement Plan:**
  - Center-aligned diverging horizontal balance bars (**Should receive** vs. **Needs to pay** vs. **Settled**).
  - Auto-computed minimal transfer slips with one-click **Mark as paid**, manual/partial payment recording, and **Undo** history.
- **Interactive Live Demo on Landing Page:**
  - Visitors can test live 3-person split calculations right on [`/`](./FE/src/pages/Landing.jsx) before creating an account.

<details>
<summary><strong>Click to inspect how each Split Mode handles rounding & validation</strong></summary>

| Split Mode | Input Type | Rounding & Precision Rule | Validation Enforced |
| --- | --- | --- | --- |
| **Equal** | Selected participant checkboxes | Integer division `Math.floor(totalPaise / n)` + `+1` paisa to first `remainder` members | Amount `> 0`, at least 1 participant selected |
| **Exact (`₹`)** | Per-member INR input | Parsed via `toPaise()` (up to 2 decimals, max ₹1,00,00,000) | Sum of participant paise must strictly equal total bill paise |
| **Percentage (`%`)** | Per-member `%` input | Cumulative proportional rounding `Math.round(total * runningPct / 10000) - allocated` | Each `%` in `[0, 100]`, total `%` strictly equals `100.00%` |

</details>

---

## End-to-End User Flow

```mermaid
flowchart LR
    A["Landing Page (/) + Live 3-Person Demo"] --> B["Login / Register (/login, /register)"]
    B --> C["Dashboard (/dashboard): Overview Stats & Groups"]
    C --> D["Group Hub (/groups/:id): Workspace & Summary"]
    D --> E["Members (/members): Batch Add or Guarded Remove"]
    D --> F["Add / Edit Expense (/expense): Equal, Exact, Percent"]
    F --> G["Ledger (/ledger): Expandable Share Breakdown"]
    G --> H["Balances (/balances): Diverging Visual Bars"]
    H --> I["Settlement (/settlement): Greedy Transfers, Mark Paid & Undo"]
```

---

## Greedy Settlement Algorithm & Visual Charts

### How the Optimizer Works (`FE/src/utils/calculations.js`)

1. **Initialize** every member's net balance to `0` paise (`Object.create(null)`).
2. **Accumulate Expenses:** Credit `paidBy` with `+amount` paise and debit each participant by `-shareAmount` paise.
3. **Apply Confirmed Settlements:** Credit `from` (payer) by `+amount` paise and debit `to` (receiver) by `-amount` paise.
4. **Partition & Sort (`O(n log n)`):** Separate net balances into **Debtors** (`balance < 0`) and **Creditors** (`balance > 0`), sorting both descending by magnitude.
5. **Two-Pointer Greedy Match (`O(n)`):** Match the current largest debtor and largest creditor for `min(debt, credit)`, subtract from both, and advance whichever pointer hits `0`.

```mermaid
flowchart TD
    Start["Inputs: Group Members, Expenses, Recorded Settlements"] --> Paise["Convert Amounts to Integer Paise"]
    Paise --> Net["Compute Net Balance per Member"]
    Net --> Split["Partition into Debtors (< 0) and Creditors (> 0)"]
    Split --> Sort["Sort Both Lists Descending by Amount"]
    Sort --> Loop{"Debtors and Creditors Remaining?"}
    Loop -- "Yes" --> Match["Create Transfer: min(debtor, creditor)"]
    Match --> Update["Subtract Transfer and Advance Zeroed Pointer"]
    Update --> Loop
    Loop -- "No" --> Done["Return Optimal Transfer List (at most n - 1)"]
```

### Worked Visual Example (`Manali Trip 2026`)

Consider a 4-member trip (`Sameer`, `Aarav`, `Priya`, `Kabir`) with three expenses totaling **₹6,200.00**:

```mermaid
pie showData
    title "Expense Breakdown by Split Method (Total: INR 6,200)"
    "Resort Stay - Equal Split (Aarav paid)" : 4000
    "Mountain Taxi - Exact Split for 3 (Priya paid)" : 1200
    "Cafe Dinner - 25% Equal Split (Sameer paid)" : 1000
```

| Expense | Paid By | Split Type | Per-Member Share |
| --- | --- | --- | --- |
| **Resort Stay** (₹4,000) | Aarav | `equal` (all 4) | Sameer ₹1,000 · Aarav ₹1,000 · Priya ₹1,000 · Kabir ₹1,000 |
| **Mountain Taxi** (₹1,200) | Priya | `exact` (3 selected) | Sameer ₹400 · Aarav ₹400 · Kabir ₹400 · *(Priya ₹0)* |
| **Cafe Dinner** (₹1,000) | Sameer | `percentage` (25% each) | Sameer ₹250 · Aarav ₹250 · Priya ₹250 · Kabir ₹250 |

After netting paid amounts against shares, the group's net balances are:

```mermaid
xychart-beta
    title "Net Member Balances Before Settlement (INR)"
    x-axis ["Aarav", "Priya", "Sameer", "Kabir"]
    y-axis "Net Balance (INR)" -2000 --> 2500
    bar [2350, -50, -650, -1650]
```

| Metric | Without Optimizer (Pairwise Expense Debts) | With FairShare Greedy Optimizer |
| --- | --- | --- |
| **Required Transfers** | Up to **9** individual bill-by-bill debts | **3** consolidated transfers (`n - 1`) |
| **Suggested Plan** | Multiple overlapping cross-payments | `1.` Kabir → Aarav **₹1,650.00**<br>`2.` Sameer → Aarav **₹650.00**<br>`3.` Priya → Aarav **₹50.00** |
| **Total Outstanding** | ₹2,350.00 | ₹2,350.00 (clears to ₹0.00 in 3 steps) |

---

## System Architecture

```mermaid
flowchart TB
    Browser["Web Browser (Client)"]

    subgraph Frontends["Frontend Editions"]
        FE["Final React SPA (FE/ :5173)"]
        Legacy["Vanilla Multi-Page UI (frontend/)"]
        CE1["Standalone Prototype (CE1/)"]
    end

    Browser --> FE
    Browser --> Legacy
    Browser --> CE1

    CE1 --> WebStorage["localStorage + sessionStorage"]

    subgraph Backend["Express 5 REST API (CE2/ & backend/ :5000)"]
        AuthRoutes["/api/auth (Public)"]
        Health["/api/health & /api/protected-test"]
        Protect["authMiddleware (JWT Bearer Verify)"]
        Controllers["groupController · memberController · expenseController · settlementRoutes"]
    end

    FE -->|"Axios + JWT Interceptor"| AuthRoutes
    FE -->|"Axios + JWT Interceptor"| Protect
    Legacy -->|"Fetch + JWT"| Protect
    Protect --> Controllers

    AuthRoutes --> DB[("MongoDB via Mongoose 9")]
    Controllers --> DB
```

### Auth & Settlement Sequence

```mermaid
sequenceDiagram
    actor U as User
    participant R as React UI (FE/)
    participant A as Axios Interceptor
    participant E as Express API (CE2/)
    participant M as MongoDB

    U->>R: Log in (/login)
    R->>E: POST /api/auth/login
    E->>M: User.findOne(email).select("+password")
    M-->>E: User record
    E-->>R: 200 OK + signed JWT (1d)
    R->>R: Store fairshare_token & fairshare_user in localStorage

    U->>R: Click "Mark as paid" on /settlement
    R->>A: POST /api/settlements
    A->>E: Header Authorization: Bearer <token>
    E->>E: protect() verifies JWT -> req.user.userId
    E->>M: Validate group ownership & create Settlement
    M-->>E: Saved Settlement document
    E-->>R: 201 Created
    R->>R: Recompute balances & greedy transfer slips
```

### Database Schema (Mongoose Models)

```mermaid
erDiagram
    USER ||--o{ GROUP : "createdBy"
    GROUP ||--o{ EXPENSE : "groupId"
    GROUP ||--o{ SETTLEMENT : "groupId"
    GROUP ||--o{ MEMBER : "groupId (schema)"

    USER {
        ObjectId _id
        string name "required, max 50"
        string email "required, unique, lowercase"
        string password "bcrypt hash, min 8, select: false"
    }
    GROUP {
        ObjectId _id
        string name "required"
        string description
        ObjectId createdBy "ref User"
        string[] members "embedded display names"
    }
    EXPENSE {
        ObjectId _id
        string groupId "required"
        string description "required"
        number amount "min 0.01"
        string paidBy "required"
        string splitType "equal | exact | percentage"
        array participants "memberId + shareAmount"
    }
    SETTLEMENT {
        ObjectId _id
        string groupId "required"
        string from "required"
        string to "required"
        number amount "min 0.01"
        string note
        date settledAt
    }
    MEMBER {
        ObjectId _id
        ObjectId groupId "ref Group"
        string name "unique case-insensitive, max 24"
    }
```

---

## Technology Stack

| Layer | Technologies & Libraries |
| --- | --- |
| **React Frontend (`FE/`)** | React `19.3`, Vite `8.4`, React Router `7.18`, Axios `1.22`, Tailwind CSS `4.3` (`@tailwindcss/vite`), Lucide React `1.89`, Scoped CSS |
| **Legacy Frontends (`frontend/`, `CE1/`)** | HTML5, CSS3, Vanilla JavaScript (ES6+), Web Storage API (`localStorage` / `sessionStorage`) |
| **Backend (`CE2/`, `backend/`)** | Node.js, Express `5.3`, Mongoose `9.11`, `jsonwebtoken` `9.0`, `bcryptjs` `3.0`, `cors` `2.8`, `dotenv` `18.0` |
| **Database** | MongoDB (Local `127.0.0.1:27017` or MongoDB Atlas) |
| **Quality & Dev Tools** | ESLint `10.15`, `eslint-plugin-react-hooks`, Nodemon `3.1`, Git, GitHub |

---

## Repository Structure & Evolution

```mermaid
flowchart LR
    P1["CE1/ (Phase 1): Standalone HTML/CSS/JS + localStorage"] --> P2["frontend/ + backend/: Vanilla JS Multi-Page + Express API"]
    P2 --> P3["FE/ + CE2/: React 19 + Vite SPA + MVC Express API"]
```

<details>
<summary><strong>Click to expand full 5-folder file map</strong></summary>

```text
FairShare/
├── FE/                               # Final React 19 + Vite frontend
│   ├── public/                       # favicon.svg, icons.svg
│   ├── src/
│   │   ├── components/               # GroupCard.jsx, ProtectedRoute.jsx
│   │   ├── context/                  # AuthContext.jsx, useAuth.js
│   │   ├── layouts/                  # AppLayout.jsx, GroupLayout.jsx
│   │   ├── pages/                    # Landing, AuthPage, Login, Register, Dashboard,
│   │   │                             # Group, Members, Expense, Ledger, Finances, Profile
│   │   ├── services/api.js           # Axios client + JWT Authorization interceptor
│   │   ├── styles/                   # Scoped original-landing, original-app & page CSS
│   │   ├── utils/calculations.js     # toPaise, calculateShares, calculateBalances, optimizeSettlement
│   │   ├── App.jsx                   # React Router v7 route definitions
│   │   └── main.jsx                  # Entry point
│   ├── .env.example
│   ├── eslint.config.js
│   ├── vite.config.js
│   └── package.json
├── CE2/                              # Final Express + Mongoose MVC backend (mirrors backend/)
│   ├── config/db.js                  # connectDB()
│   ├── controllers/                  # authController, groupController, memberController, expenseController
│   ├── middleware/authMiddleware.js  # protect() Bearer JWT guard
│   ├── models/                       # User, Group, Member, Expense, Settlement
│   ├── routes/                       # authRoutes, groupRoutes, memberRoutes, expenseRoutes, settlementRoutes
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── backend/                          # Original Express + Mongoose backend (same codebase as CE2/)
├── frontend/                         # Original multi-page HTML/CSS/JS client (core.js + 10 HTML pages)
├── CE1/                              # Standalone Phase 1 HTML/CSS/JS submission (no backend required)
├── .gitignore
└── README.md
```

</details>

---

## React Application Routes (`FE/`)

| Route | Access | Page Component | Responsibility |
| --- | --- | --- | --- |
| `/` | Public | `Landing.jsx` | Hero overview, feature cards, interactive 3-person live demo |
| `/login` | Public | `AuthPage.jsx` | Sign-in form with sliding sample settlement panel |
| `/register` | Public | `AuthPage.jsx` | Registration form (min 8-char password + confirmation check) |
| `/dashboard` | Protected | `Dashboard.jsx` | Global stats (`Total spent`, `Your groups`, `Expenses`, `Transfers`), create/delete groups |
| `/profile` | Protected | `Profile.jsx` | Read-only account view and logout button |
| `/groups/:groupId` | Protected | `GroupLayout` + `Group.jsx` | Breadcrumb bar, group metrics, 5 navigation tiles, member chips, delete group |
| `/groups/:groupId/members` | Protected | `Members.jsx` | Single or comma-separated batch add + guarded removal |
| `/groups/:groupId/expense/:expenseId?` | Protected | `Expense.jsx` | Create or edit expense with `Equal`, `Exact ₹`, or `Percent %` split |
| `/groups/:groupId/ledger` | Protected | `Ledger.jsx` | Expense summary strip, expandable share breakdown, edit & delete |
| `/groups/:groupId/balances` | Protected | `Finances.jsx` | Horizontal diverging bar chart showing net balances |
| `/groups/:groupId/settlement` | Protected | `Finances.jsx` | Greedy settlement slips (`Mark as paid`), manual payment form, history & `Undo` |

---

## REST API Overview

All endpoints are mounted under `/api` in [`CE2/server.js`](./CE2/server.js). Protected endpoints require `Authorization: Bearer <token>`.

| Category | Method | Endpoint | Purpose & Key Rules |
| --- | --- | --- | --- |
| **System** | `GET` | `/api/health` | Public health check (`{ success, message }`) |
| **System** | `GET` | `/api/protected-test` | Verifies JWT and returns `req.user.userId` |
| **Auth** | `POST` | `/api/auth/register` | Creates user (`name` ≤ 50, valid `email`, `password` ≥ 8 hashed with `bcryptjs`) |
| **Auth** | `POST` | `/api/auth/login` | Validates password and returns 1-day JWT + `{ id, name, email }` |
| **Groups** | `GET / POST` | `/api/groups` | List creator's groups or create group (auto-adds creator to `members`) |
| **Groups** | `GET / PUT / DELETE` | `/api/groups/:id` | Read, update (`name`, `description`, `members`), or delete owned group |
| **Members** | `GET / POST` | `/api/members` | List members (optional `?groupId=`) or add member (`name` ≤ 24, unique per group) |
| **Members** | `GET / PUT / DELETE` | `/api/members/:id` | Lookup (`?groupId=&name=`), rename (`groupId`, `oldName`, `name`), or remove (`groupId`, `name` in body) |
| **Expenses** | `GET / POST` | `/api/expenses` | List expenses for owned groups (optional `?groupId=`) or create expense |
| **Expenses** | `GET / PUT / DELETE` | `/api/expenses/:id` | Read, update, or delete single expense after verifying group ownership |
| **Settlements** | `GET / POST` | `/api/settlements` | List by `?groupId=` (`settledAt` desc) or record payment (`from !== to`, `amount > 0`) |
| **Settlements** | `DELETE` | `/api/settlements/:id` | Undo recorded settlement (`?groupId=` query param required) |

---

## How to Run Locally

### Prerequisites
- **Node.js** `v18+` (tested on `v24.18.0`) and **npm** (`v11+`)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** URI

### 1. Start the Backend (`CE2/` or `backend/`)

```bash
cd CE2
npm ci
```

Create `CE2/.env` (never commit `.env`):

```env
PORT=5000
MONGO_URL=mongodb://127.0.0.1:27017
MONGO_DB_NAME=fairshare_eval
JWT_SECRET=replace_with_a_long_random_secret
```

```bash
node server.js
# or for watch mode: npm start
```

> Backend runs at `http://localhost:5000` — verify at `http://localhost:5000/api/health`.

### 2. Start the React Frontend (`FE/`)

In a second terminal:

```bash
cd FE
npm ci
```

Create `FE/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

> Frontend runs at `http://localhost:5173/`.

### 3. Lint & Production Build Checks

```bash
cd FE
npm run lint
npm run build
```

### Running Legacy Editions (`CE1/` and `frontend/`)
- **`CE1/` (Offline Prototype):** Open `CE1/index.html` with Live Server or any static server. No backend required (`localStorage` persistence).
- **`frontend/` (Legacy Full-Stack):** Serve `frontend/index.html` locally; update `API_BASE_URL` in `frontend/core.js` and `frontend/login.html` to `http://localhost:5000/api` for local testing.

---

## Screenshots

> **Tip:** To display live website screenshots here without adding image files to Git, open `README.md` in GitHub's web editor and drag-and-drop PNG screenshots from `http://localhost:5173/` into the cells below.

| Landing Page & Interactive Demo | Dashboard & Group Cards |
| --- | --- |
| *Paste Landing Page screenshot here* | *Paste Dashboard screenshot here* |

| Visual Member Balances | Greedy Settlement Plan |
| --- | --- |
| *Paste Balances screenshot here* | *Paste Settlement screenshot here* |

---

## Scope & Implementation Notes

- **Creator-Owned Groups:** Groups are scoped to `createdBy: req.user.userId`; members are stored as display-name strings inside `Group.members` (while `models/Member.js` defines the standalone schema).
- **Client-Side Guardrails:** Member deletion checks (against expenses/settlements) and group deletion checks are enforced in the React frontend (`FE/`); enforcing cascading/server-side referential checks in Express is planned future work.
- **Manual Payment Tracking:** Settlements are manually confirmed and logged; FairShare does not process real bank/UPI transfers.
- **Profile Page Notes:** `POST /api/auth/login` currently returns `{ id, name, email }` without `createdAt` (so `/profile` shows `Member since: Not available`), and `.profile-avatar` on `/profile` relies on adding a background fill color to contrast its white initial text.

---

## Team

Developed as a three-member university project:

| Contributor | Role / Focus Area |
| --- | --- |
| **Sameer** | Backend architecture, MongoDB integration, React `FE/` & `CE1/` final evaluation setup |
| **Karan Goyal** | Dashboard UI, repository organization, documentation & full-stack enhancements |
| **Harman Arora** | Balance calculations, expense form validation & responsive UI improvements |