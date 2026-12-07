# Campus AV & Equipment Loans

## Project Overview
A web application for requesting, approving, and managing campus audiovisual equipment loans.

## Main Features
- Browse campus equipment.
- Submit loan requests without logging in.
- Track requests using a tracking code.
- Coordinator can approve or deny requests.
- Detect potential booking conflicts.
- Depot Staff can record equipment pickup and return.
- Manage overdue equipment.
- Enable or disable the equipment API.

## Technologies
- Next.js and React
- TypeScript
- Tailwind CSS
- SQLite and better-sqlite3
- Node.js

## Getting Started

**1. Clone the repository**
```bash
git clone <your-github-repository-url>
cd project2-campus-equipment-loans
```

**2. Install dependencies**
```bash
npm install
```

**3. Create `.env.local`**
```env
SESSION_SECRET=your_random_secret_at_least_32_characters_long
```

**4. Set up the database**
```bash
npx tsx scripts/setup_db.ts
```

The setup script creates the database, equipment records, and two staff accounts. It displays temporary passwords in the terminal when the accounts are first created. Save these passwords.

To reset both staff passwords, run:
```bash
npx tsx scripts/reset_password.ts
```
Each new password must contain at least 12 characters.

**5. Start the application**
```bash
npm run dev
```

Open http://localhost:3000.

## Application Pages

|         Page           |               Purpose              |
|------------------------|------------------------------------|
| `/`                    | Equipment catalogue                |
| `/request`             | Submit a loan request              |
| `/track`               | Enter a tracking code              |
| `/status/[trackingCode]`| View request status               |
| `/login`               | Staff login                        |
| `/coordinator`         | Manage requests                    |
| `/depot`               | Manage equipment pickup and return |

## API Endpoints
- `GET /api/equipment` – View active equipment.
- `GET /api/equipment/search?name=projector` – Search equipment by name.

The Coordinator can enable or disable the API.

## Database Tables
- equipment
- loan_requests
- users
- loan_events
- app_settings
- request_status_history

## Useful Commands
```bash
npx tsc --noEmit
npm run build
npm start
```

## Project Goal
To make campus equipment loan requests and tracking easier by bringing requesters and staff together in one system.