
---

## REST API Overview

All `/api/*` endpoints below are mounted in `server.js`. All group, member, expense, and settlement routes require `Authorization: Bearer <token>` via `authMiddleware.js`.

### Health & Auth

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Verify backend health (`{ success, message }`) |
| `GET` | `/api/protected-test` | JWT | Verify token and return authenticated `userId` |
| `POST` | `/api/auth/register` | Public | Register user (`name`, `email`, `password` min 8 chars) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return 1-day JWT |

### Groups & Members

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/groups` | JWT | Create group (auto-adds creator's name to `members`) |
| `GET` | `/api/groups` | JWT | List groups created by authenticated user |
| `GET` | `/api/groups/:id` | JWT | Retrieve single group owned by user |
| `PUT` | `/api/groups/:id` | JWT | Update `name`, `description`, or `members` |
| `DELETE` | `/api/groups/:id` | JWT | Delete group owned by user |
| `POST` | `/api/members` | JWT | Add member (`groupId`, `name` max 24 chars, unique) |
| `GET` | `/api/members` | JWT | List members across groups (optional `?groupId=`) |
| `GET` | `/api/members/:id` | JWT | Lookup member by `?groupId=&name=` query params |
| `PUT` | `/api/members/:id` | JWT | Rename member (`groupId`, `oldName`, `name`) |
| `DELETE` | `/api/members/:id` | JWT | Remove member (`groupId`, `name` in request body) |

### Expenses & Settlements

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/expenses` | JWT | Create expense (`groupId`, `description`, `amount`, `paidBy`, `splitType`, `participants`) |
| `GET` | `/api/expenses` | JWT | List expenses for owned groups (optional `?groupId=`) |
| `GET` | `/api/expenses/:id` | JWT | Retrieve single expense after group ownership check |
| `PUT` | `/api/expenses/:id` | JWT | Update expense fields |
| `DELETE` | `/api/expenses/:id` | JWT | Delete expense |
| `GET` | `/api/settlements` | JWT | List settlements for `?groupId=` sorted by `settledAt` desc |
| `POST` | `/api/settlements` | JWT | Record settlement (`groupId`, `from`, `to`, `amount`, optional `note`) |
| `DELETE` | `/api/settlements/:id` | JWT | Undo settlement (`?groupId=` required) |

### Request & Auth Sequence

```mermaid
sequenceDiagram
    actor U as User
    participant R as React UI (FE/)
    participant A as Axios Interceptor
    participant E as Express API (CE2/)
    participant M as MongoDB

    U->>R: Submit login credentials
    R->>E: POST /api/auth/login
    E->>M: User.findOne(email).select("+password")
    M-->>E: User document
    E-->>R: 200 OK + JWT token
    R->>R: Save token & user in localStorage

    U->>R: Open Settlement & click "Mark as paid"
    R->>A: POST /api/settlements
    A->>E: Attach Authorization: Bearer <token>
    E->>E: protect() verifies JWT
    E->>M: Verify group ownership & save Settlement
    M-->>E: Saved Settlement document
    E-->>R: 201 Created
    R->>R: Recompute balances & greedy transfer slips
```