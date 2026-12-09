
---

## System Architecture

```mermaid
flowchart LR
    User["User Browser"] --> FE["React Frontend (FE/)"]
    User --> Legacy["Vanilla Frontend (frontend/)"]
    User --> CE1["Standalone Demo (CE1/)"]

    CE1 --> LS["Browser localStorage and sessionStorage"]

    FE -->|"Axios + Bearer JWT"| AuthMW["Express Auth Middleware (protect)"]
    Legacy -->|"Fetch API + Bearer JWT"| AuthMW
    FE -->|"Public Auth"| AuthRoutes["/api/auth (register, login)"]

    AuthMW --> GroupCtrl["Groups & Members Controllers"]
    AuthMW --> ExpenseCtrl["Expense Controller"]
    AuthMW --> SettleRoutes["Settlement Routes"]

    AuthRoutes --> DB[("MongoDB via Mongoose")]
    GroupCtrl --> DB
    ExpenseCtrl --> DB
    SettleRoutes --> DB
```

---

## Data Model (Mongoose Schemas)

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
        string password "bcrypt hash, select: false"
    }
    GROUP {
        ObjectId _id
        string name
        string description
        ObjectId createdBy "ref User"
        string[] members "embedded member names"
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
        string name "unique per group, max 24"
    }
```

> **Implementation note:** While `models/Member.js` defines a standalone `Member` schema, `memberController.js` stores and updates member names directly inside `Group.members` as a string array.

---

## Greedy Settlement Algorithm & Example Chart

FairShare converts every rupee value into **integer paise** (`Math.round(value * 100)`) before computing balances and settlement plans:

1. **Initialize** all group member balances to `0` paise.
2. **Process expenses:** credit `paidBy` by `+amount` and debit each participant by `-shareAmount`.
3. **Apply confirmed settlements:** credit `from` by `+amount` and debit `to` by `-amount`.
4. **Partition** members into Debtors (`balance < 0`) and Creditors (`balance > 0`), and sort both lists in **descending order** of absolute balance (`O(n log n)`).
5. **Two-pointer greedy match:** transfer `min(debtor, creditor)` between the largest remaining debtor and largest remaining creditor until all balances settle (`<= n - 1` transfers).

```mermaid
flowchart TD
    A["Load Members, Expenses, Settlements"] --> B["Convert INR to Integer Paise"]
    B --> C["Compute Net Balance per Member"]
    C --> D["Split into Debtors (< 0) and Creditors (> 0)"]
    D --> E["Sort Both Lists Descending"]
    E --> F{"More Debtors and Creditors?"}
    F -- "Yes" --> G["Transfer min(debtor, creditor)"]
    G --> H["Subtract Transfer and Advance Zeroed Pointer"]
    H --> F
    F -- "No" --> I["Output Minimal Transfer Plan"]
```

### Worked Example (`Manali Trip 2026`)

Given 3 expenses (`Resort Stay` ₹4,000 paid by Aarav, `Mountain Taxi` ₹1,200 paid by Priya for 3 members, `Cafe Dinner` ₹1,000 paid by Sameer):

```mermaid
xychart-beta
    title "Net Member Balances Before Settlement (INR)"
    x-axis ["Aarav", "Priya", "Sameer", "Kabir"]
    y-axis "Net Balance (INR)" -2000 --> 2500
    bar [2350, -50, -650, -1650]
```

- **Greedy output (3 transfers instead of up to 6 pairwise debts):**
  1. `Kabir → Aarav`: **₹1,650.00**
  2. `Sameer → Aarav`: **₹650.00**
  3. `Priya → Aarav`: **₹50.00**