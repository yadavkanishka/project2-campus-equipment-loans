# Campus AV & Equipment Loans

## 1. Project Overview

Campus AV & Equipment Loans is a web application for managing campus audiovisual equipment loans. It allows requesters to submit requests, Coordinators to review them, and Depot Staff to manage equipment pickup and return.

## 2. Main Features

- Browse available equipment.
- Submit loan requests without logging in.
- Validate request information.
- Track requests using a unique tracking code.
- Approve or deny requests as a Coordinator.
- Detect potential booking conflicts.
- Record equipment pickup and return.
- Identify overdue equipment.
- View request status history.
- Enable or disable the equipment API.

## 3. Technologies Used

- Next.js 16.4.6
- React 19.3.0
- TypeScript 5.9.3
- Tailwind CSS 4.3.3
- SQLite
- better-sqlite3 13.2.0
- Node.js 22.23.5

## 4. Getting Started

### Step 1: Extract the Project

Extract the submitted ZIP file and open the `project2-campus-equipment-loans` folder in your terminal.

### Step 2: Install Dependencies

Make sure Node.js v22.23.5 is installed.

Run:

```bash
npm ci
```

### Step 3: Environment Configuration

The submitted project includes a `.env.local` file containing the `SESSION_SECRET` required by the application.

Keep this file in the project root directory. No additional environment file configuration is required.

### Step 4: Set Up the Database

Run:

```bash
npx tsx scripts/setup_db.ts
```

This script creates the database tables, starting equipment records, and staff test accounts.

The database is stored at:

`data/campus-equipment.db`

### Step 5: Start the Application

Run:

```bash
npm run dev
```

Open:

http://localhost:3000

## 5. Staff Login Credentials

Use these test accounts to access the staff dashboards.

| Role | Username | Password |
|---|---|---|
| Coordinator | coordinator | Testlogin123 |
| Depot Staff | depotstaff | Testlogin123 |

## 6. Application Pages

| Route | Purpose |
|---|---|
| `/` | Equipment catalogue |
| `/request` | Submit a loan request |
| `/track` | Enter a tracking code |
| `/status` | Public request status lookup |
| `/status/[trackingCode]` | View request details |
| `/login` | Staff login |
| `/coordinator` | Coordinator dashboard |
| `/depot` | Depot Staff dashboard |

## 7. API Endpoints

The application provides two read-only equipment endpoints.

**Get all equipment**

```http
GET /api/equipment
```

**Search equipment by name**

```http
GET /api/equipment/search?name=projector
```

The Coordinator can enable or disable the API through the dashboard. Disabled endpoints return an error instead of equipment data.

## 8. Database Tables

- equipment
- loan_requests
- users
- loan_events
- app_settings
- request_status_history

## 9. Useful Commands

Check TypeScript:

```bash
npx tsc --noEmit
```

Create a production build:

```bash
npm run build
```

Start the production application after building:

```bash
npm start
```

Start the development server:

```bash
npm run dev
```

## 10. Project Goal

The goal of this project is to make campus equipment loan requests, approvals, tracking, pickup, and returns easier to manage through one application.