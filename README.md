
---

## React Application Routes (`FE/`)

| Route | Access | Page Component | Purpose |
| --- | --- | --- | --- |
| `/` | Public | `Landing.jsx` | Hero preview, feature overview, live 3-person settlement demo |
| `/login` | Public | `AuthPage.jsx` | Sign-in form with sliding brand panel |
| `/register` | Public | `AuthPage.jsx` | Account creation form (min 8-char password + confirmation) |
| `/dashboard` | Protected | `Dashboard.jsx` | Spending overview stats, create group, group cards |
| `/profile` | Protected | `Profile.jsx` | Account details and logout |
| `/groups/:groupId` | Protected | `GroupLayout` + `Group.jsx` | Group summary stats, workspace tiles, member chips, delete group |
| `/groups/:groupId/members` | Protected | `Members.jsx` | Single or comma-separated batch member management |
| `/groups/:groupId/expense/:expenseId?` | Protected | `Expense.jsx` | Add or edit expenses (`equal`, `exact`, `percentage`) |
| `/groups/:groupId/ledger` | Protected | `Ledger.jsx` | Expense history with share details, edit, and delete |
| `/groups/:groupId/balances` | Protected | `Finances.jsx` | Horizontal diverging bar chart of net member balances |
| `/groups/:groupId/settlement` | Protected | `Finances.jsx` | Greedy settlement slips, manual payment form, payment history & undo |

---

## How to Run Locally

### Prerequisites
- Node.js (v18+ recommended; tested on v24.18.0) and npm
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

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

Backend URL: `http://localhost:5000` (health check: `http://localhost:5000/api/health`)

### 2. Start the React Frontend (`FE/`)

Open a second terminal:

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

Frontend URL: `http://localhost:5173`

### 3. Lint & Production Build Verification

```bash
cd FE
npm run lint
npm run build
```

The production bundle is generated in `FE/dist/`.

### Running Legacy Editions (`frontend/` or `CE1/`)
- **`CE1/` (Standalone Prototype):** Open `CE1/index.html` with VS Code Live Server or a static server. No backend required; all accounts and groups persist in `localStorage`.
- **`frontend/` (Original Full-Stack Vanilla UI):** Serve `frontend/index.html` with a local static server. Update `API_BASE_URL` in `frontend/core.js` and `frontend/login.html` if pointing to `http://localhost:5000/api` instead of the deployed Render URL.

---

## Project Evolution

```mermaid
flowchart LR
    P1["CE1/ (Phase 1): Standalone HTML/CSS/JS + localStorage"] --> P2["frontend/ + backend/: Multi-page Vanilla JS + Express/MongoDB"]
    P2 --> P3["FE/ + CE2/: React 19 + Vite SPA + MVC Express API"]
```

---

## Screenshots

> Add screenshots of your live app (`http://localhost:5173`) here — tip: paste PNGs directly into GitHub's web editor for `README.md` to host them via `github.com/user-attachments/assets/...` without adding extra image files to Git.

| Landing & Interactive Demo | Dashboard & Groups |
| --- | --- |
| *Add Landing screenshot URL* | *Add Dashboard screenshot URL* |

| Member Balances | Greedy Settlement Plan |
| --- | --- |
| *Add Balances screenshot URL* | *Add Settlement screenshot URL* |

---

## Scope & Known Implementation Notes

- **Creator-Owned Groups:** Groups are scoped to `createdBy: req.user.userId`; members are tracked by display name inside `Group.members` rather than linked user accounts.
- **Manual Payment Recording:** FairShare calculates and logs settlements manually and does not integrate real payment gateways.
- **Deletion & Guard Rails:** Member removal checks against existing expenses/settlements and group deletion checks are enforced in the React frontend (`FE/`); adding cascading or strict server-side integrity guards is planned future work.
- **Profile Metadata:** `POST /api/auth/login` currently returns `{ id, name, email }`, so `Member since` displays `Not available` on `/profile` unless `createdAt` is included in the login payload, and the `.profile-avatar` circle on `/profile` does not yet specify a fill color.

---

## Team

Developed as a three-member university project by **Sameer**, **Karan Goyal**, and **Harman Arora**.