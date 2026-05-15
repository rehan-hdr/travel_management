# Walee

A full-stack corporate travel management platform for a software company. Covers the complete lifecycle of an employee trip — from request submission through multi-level approval, document management, expense tracking, and finance reimbursement.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), Tailwind CSS v4, Zustand, react-hook-form + Zod |
| Backend | NestJS 11, Prisma ORM, JWT Auth |
| Database | PostgreSQL 17 |

---

## User Roles

| Role | Description |
|---|---|
| **Employee** | Submits travel requests, uploads documents, tracks status, submits expense claims |
| **Manager** | Approves or rejects team travel requests, can request changes |
| **HR / Admin** | Verifies HR-level approvals (international and escalated trips), views all requests |
| **Finance** | Approves travel budgets, processes expense reimbursements |

---

## End-to-End Flow

```
Employee submits request
        ↓
Manager reviews (approve / reject / request changes)
        ↓
HR verifies compliance (all trips)
        ↓
Finance approves budget
        ↓
Employee travels
        ↓
Employee submits expense claim + items
        ↓
Finance approves and reimburses
```

---

## Features by Module

### Employee

#### Travel Request
- Multi-step form (3 steps: Trip Details → Accommodation → Budget & Review)
- Per-step validation before advancing — form cannot skip to next step with errors
- **Travel Type:** Domestic / International
- **Trip Type:** Round Trip / Multi-City
- **Destination(s):** free text (stored as array, supports multi-city future extension)
- **Dates:** Departure + Return with date picker
- **Travel Mode:** Flight / Train / Car
- **Purpose:** Client Meeting, Conference, Training, Deployment, Audit, Emergency Support, Other
- **Purpose Details:** free text description
- **Accommodation:** optional hotel with category selection (Budget / Standard / Premium)
- **Advance Required:** checkbox
- **Estimated Budget:** in PKR
- Policy enforcement: start date must be in the future; minimum 7 days advance notice required

#### Trip Management
- View all personal trips in a table (destination, date range, status badge)
- Click into a trip for full detail view: trip info grid, approval timeline, document list
- **CHANGES_REQUESTED status:** amber banner shows reviewer feedback + "Edit & Resubmit" button at top
- Edit & Resubmit page: pre-fills all fields, lets employee update, then resubmits for approval
- Cancel a request (allowed in DRAFT or PENDING_MANAGER status)
- Upload documents (PDF, JPG, PNG) per request
- Delete uploaded documents

#### Expense Claims
- Start a new claim against any approved trip (select trip, choose currency)
- Add itemized expenses per claim:
  - **Categories:** Travel Tickets, Accommodation, Meals, Local Transport, Miscellaneous
  - Description, amount, date incurred
  - Receipt file upload (optional, via multipart/form-data)
- Expand/collapse claim to view item list in table format
- Submit a claim for finance review (only available when at least one item exists)
- View all claims with status badges and totals

#### Dashboard
- Stats: Active Requests, Approved Trips, Pending Approvals
- Upcoming trips list (next approved trips with destination and date range)
- Recent expense claims list

---

### Manager

#### Dashboard
- Stats: Pending Approvals count, Approved Trips, Team Pending, Total Approved Budget
- Pending approvals feed with quick Approve / Reject buttons
- Navigates to full approvals page

#### Approvals
- Table of all pending travel requests from direct reports
- Click any row to open a **full detail modal** showing:
  - Employee name, ID, department
  - Destination, date range, travel mode, trip type, purpose, budget
  - Accommodation, advance, project, visa info
  - Current status badge
- Modal footer: Approve / Reject / Request Changes (each opens a comments modal)
- Table action buttons (approve/reject/request-changes icons) also work directly without opening the modal

#### Team Travel
- Read-only table of all travel requests from team members
- Shows destination, date range, travel type, status

---

### HR / Admin

#### Dashboard
- Stats: Total Requests, Pending HR Approvals, International Trips, Approved Trips
- Recent requests list

#### All Requests
- Full-org view of every travel request
- Search by destination, employee name, or travel type
- Click any row to open full **trip detail modal** (read-only)

#### Verifications
- HR-level pending approvals queue (international and escalated requests)
- Search by destination or employee
- Click row to open **full trip detail modal** with Approve / Reject buttons in footer
- Inline Approve / Reject buttons in the table also work independently

---

### Finance

#### Dashboard
- Stats: Pending Finance Approvals, Submitted Expense Claims, Total Approved Budget, Approved Trips
- Pending budget approvals feed
- Recent expense claims feed

#### Budget Approvals
- Table of pending travel budget approvals
- Search by destination or employee
- Click row to open **full trip detail modal** with Approve / Reject in footer
- Inline approve/reject icon buttons in table also work independently
- Reject / Approve open a comments modal for optional notes

#### Expense Claims
- Table of all submitted expense claims across the org
- Search by trip destination or employee name
- Click row to open **trip detail modal** showing the associated travel request
- **Approve** button shown for `SUBMITTED` claims
- **Reimburse** button shown for `FINANCE_APPROVED` claims

---

## Approval Status Flow

```
DRAFT → PENDING_MANAGER → PENDING_HR → PENDING_FINANCE → APPROVED
                                                              ↑
                     REJECTED ←─────── (any stage) ──────────┘
                CHANGES_REQUESTED ← (manager can send back)
                     CANCELLED ← (employee can cancel DRAFT or PENDING_MANAGER)
```

## Expense Claim Status Flow

```
DRAFT → SUBMITTED → MANAGER_APPROVED → FINANCE_APPROVED → REIMBURSED
                                             ↑
                  REJECTED ←────────── (any stage)
```

---

## Running the Project

### Prerequisites
- Node.js v20+
- PostgreSQL 17 running with database `tms_db`

### Backend

```bash
cd apps/backend

# Set environment variables
$env:DATABASE_URL="postgresql://postgres:<password>@localhost:5432/tms_db?schema=public"
$env:JWT_SECRET="walee-super-secret-jwt-key-change-in-production"

# Install & migrate
npm install
npx prisma migrate deploy
npx prisma generate

# Build and run
npm run build
node dist/src/main
# Runs on http://localhost:3001/api
```

### Frontend

```bash
cd apps/frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

---

## API Summary

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Current user info |
| GET | `/api/travel-requests` | List requests (scoped by role) |
| POST | `/api/travel-requests` | Create a new request |
| GET | `/api/travel-requests/:id` | Get request detail |
| PATCH | `/api/travel-requests/:id` | Update a DRAFT or CHANGES_REQUESTED request |
| POST | `/api/travel-requests/:id/submit` | Submit for approval |
| PATCH | `/api/travel-requests/:id/cancel` | Cancel a request |
| GET | `/api/approvals/pending` | List pending approvals for current user's role |
| GET | `/api/approvals/request/:requestId` | Approval timeline for a request |
| POST | `/api/approvals/:id/act` | Approve / Reject / Request Changes |
| GET | `/api/expenses` | List expense claims (scoped by role) |
| POST | `/api/expenses` | Create a new expense claim |
| POST | `/api/expenses/:claimId/items` | Add an expense item (multipart/form-data) |
| DELETE | `/api/expenses/:claimId/items/:itemId` | Remove an expense item |
| POST | `/api/expenses/:claimId/submit` | Submit claim for review |
| PATCH | `/api/expenses/:claimId/approve` | Finance approve a claim |
| PATCH | `/api/expenses/:claimId/reimburse` | Mark claim as reimbursed |
| POST | `/api/documents/request/:requestId` | Upload a document |
| GET | `/api/documents/request/:requestId` | List documents for a request |
| DELETE | `/api/documents/:id` | Delete a document |
| GET | `/api/dashboard/employee` | Employee dashboard data |
| GET | `/api/dashboard/manager` | Manager dashboard data |
| GET | `/api/dashboard/hr` | HR dashboard data |
| GET | `/api/dashboard/finance` | Finance dashboard data |
| GET | `/api/notifications` | List notifications |
| PATCH | `/api/notifications/:id/read` | Mark notification read |
| PATCH | `/api/notifications/mark-all-read` | Mark all read |
