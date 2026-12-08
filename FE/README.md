# FairShare — Dynamic Split-Bill Settlement Optimizer

FairShare is a MERN-stack group expense management application developed as a university team project. It allows users to create groups, record shared expenses, calculate outstanding balances and generate an efficient settlement plan using a greedy algorithm.

## Features

- User registration, login and logout with JWT authentication
- Group creation and member management
- Equal, exact-amount and percentage-based expense splitting
- Expense ledger with editing and deletion
- Group overview and financial statistics
- Member balances, including recorded settlements
- Greedy settlement suggestions, partial payments, payment history and undo
- Responsive React interface and read-only user profile

## Technology stack

| Layer | Technology |
| --- | --- |
| CE1 frontend | HTML, CSS, vanilla JavaScript |
| Final frontend | React, JavaScript, JSX, Vite, React Router, Tailwind CSS, Axios, Lucide React |
| Backend | Node.js, Express.js, REST APIs, JWT, bcryptjs |
| Database | MongoDB Atlas, Mongoose |
| Development | VS Code, npm, Git, GitHub, ESLint |

## Repository structure

```text
FairShare/
├── frontend/          # Original vanilla JavaScript frontend
├── backend/           # Original API with local database configuration
├── CE1/               # Academic snapshot of the original project
│   ├── frontend/
│   └── backend/
├── CE2/               # MVC-style backend submission
├── FE/                # Final React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
├── .gitignore
└── README.md
```

The original root folders are retained to avoid disrupting existing deployment paths. CE1 and CE2 are academic copies of the original implementation; FE is its React conversion. The professional FairShare 2.0 work is maintained separately on the `sameer` branch.

## Run locally

Requirements: Node.js, npm, and a MongoDB connection with access to a dedicated evaluation database. Run the following commands from the repository root, in separate terminals.

### 1. Start the backend (CE2)

```bash
cd CE2
npm ci
```

Create `CE2/.env` using the following template. Supply your own MongoDB connection string and a strong JWT secret; do not commit this file.

```env
PORT=5000
MONGO_URL=your_mongodb_connection_string
MONGO_DB_NAME=fairshare_eval
JWT_SECRET=your_long_random_secret
```

```bash
npm start
```

Backend: `http://localhost:5000`

Health endpoint: `http://localhost:5000/api/health`

You can alternatively run the equivalent root `backend/` folder using its own `.env`. Run only one backend on port 5000.

### 2. Start the React frontend (FE)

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

Open `http://localhost:5173` (or the local URL printed by Vite). Register an evaluation account, log in and create a group.

### 3. Check the frontend

```bash
npm run lint
npm run build
```

The production build is generated in `FE/dist/`.

### Run the CE1 frontend

Open `CE1/frontend/index.html` with a local web server such as VS Code Live Server. Its original `core.js` uses a configured remote API URL. For a local demonstration, set `API_BASE_URL` in that copy to `http://localhost:5000/api` and start a compatible backend from the instructions above. The original root frontend is left unchanged.

## Application architecture

```text
React frontend (FE)
        |
        | Axios / HTTP / JSON / JWT
        v
Express REST API (CE2)
        |
        | Routes, controllers, authentication middleware
        v
Mongoose models --> MongoDB Atlas
```

React uses functional components, props, useState, useEffect, controlled forms, conditional rendering, Context API, protected routes, dynamic route parameters and nested layouts. Axios attaches the JWT to protected requests.

## API overview

All paths below have the `/api` prefix. Group, member, expense and settlement endpoints require an authenticated request.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Check backend availability |
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Log in and obtain a token |
| GET / POST | `/groups` | List or create groups |
| GET / PUT / DELETE | `/groups/:id` | Read, update or delete a group |
| GET / POST | `/members` | List or add members |
| GET / PUT / DELETE | `/members/:id` | Read, update or remove a member |
| GET / POST | `/expenses` | List or create expenses |
| GET / PUT / DELETE | `/expenses/:id` | Read, update or delete an expense |
| GET / POST | `/settlements` | List or record payments |
| DELETE | `/settlements/:id` | Undo a recorded payment |

Group-specific expense and settlement lists use the `groupId` query parameter.

## Settlement algorithm

1. Initialize each member's balance to zero.
2. Add the amount paid by each payer and subtract each participant's share.
3. Apply recorded settlements to reduce outstanding debt and credit.
4. Separate negative balances (debtors) from positive balances (creditors).
5. Sort both lists in descending order of their outstanding amounts.
6. Match the current debtor and creditor using the smaller of their remaining amounts.
7. Update both balances and move the pointers when a balance reaches zero.

For n members, sorting and matching take O(n log n) time and O(n) auxiliary space. Initial balance calculation also depends on the number of expense shares and settlements. The greedy approach provides an efficient plan but does not guarantee the globally minimum number of transfers in all cases.

Example: if Sameer owes ₹400 and Harman owes ₹600 while Karan should receive ₹1,000, the algorithm suggests two payments: Harman to Karan ₹600 and Sameer to Karan ₹400.

## Scope and limitations

This is the academic edition, not a production financial service. Settlements are recorded manually; FairShare does not transfer or verify real payments. The original backend uses name-based group membership and creator-owned groups. Some financial and deletion checks are performed in the frontend; production-grade server-side validation, concurrent payment safeguards, stronger session management and shared-account collaboration are future work.

## Team project

FairShare was developed as a three-member university project for continuous and final evaluation. Team members and their individual contributions can be added here before submission.
