# Sprint Dashboard

A web application for senior leadership to track team sprint progress, with login authentication, live sprint dashboards, and SharePoint status report integration.

---

## Project Structure

```
sprint-dashboard/
├── backend/                  # Node.js + Express API
│   ├── server.js
│   ├── routes/
│   │   ├── auth.js           # Login / logout
│   │   ├── sprints.js        # Sprint data from .xlsx files
│   │   └── report.js         # SharePoint status report
│   ├── middleware/
│   │   └── auth.js           # JWT verification middleware
│   └── data/
│       └── sprints/          # ← Put your .xlsx sprint files here
│           └── sprint-sample.xlsx
├── frontend/                 # React app
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── StatusReport.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── SprintCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── package.json              # Root (backend)
```

---

## Quick Start

### 1. Install dependencies

```bash
# Backend
cd sprint-dashboard
npm install

# Frontend
cd frontend
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` in the root and fill in:

```env
JWT_SECRET=your_secret_key_here
PORT=3001

# SharePoint (configure when ready)
SHAREPOINT_SITE_URL=https://yourcompany.sharepoint.com/sites/yoursite
SHAREPOINT_REPORT_PATH=/Shared Documents/Status Reports/latest-report.pptx
SHAREPOINT_CLIENT_ID=your_azure_app_client_id
SHAREPOINT_CLIENT_SECRET=your_azure_app_client_secret
SHAREPOINT_TENANT_ID=your_azure_tenant_id
```

### 3. Add sprint data

Place your `.xlsx` sprint files in `backend/data/sprints/`.

Expected columns in each sheet (one sheet = one sprint):
| Column | Description |
|--------|-------------|
| Key | Jira story key (e.g. ENG-101) |
| Summary | Story title |
| Status | To Do / In Progress / Done / Blocked |
| Assignee | Team member name |
| Story Points | Numeric estimate |
| Due Date | YYYY-MM-DD |
| Priority | Blocker / High / Medium / Low |
| Epic | Parent epic name |

### 4. Run the app

```bash
# From root — runs both backend and frontend concurrently
npm run dev
```

App runs at: **http://localhost:5173**
API runs at: **http://localhost:3001**

---

## Default Users

Configured in `backend/routes/auth.js`. Change before deploying.

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | Admin |
| leadership | lead123 | Viewer |
| pm | pm123 | Viewer |

---

## SharePoint Integration

When ready to connect SharePoint:

1. Register an Azure AD app with `Sites.Read.All` permission
2. Fill in the four `SHAREPOINT_*` env vars
3. The app will fetch and stream the `.pptx` file through the backend proxy

---

## GitHub Repository Setup

```bash
git init
git add .
git commit -m "Initial commit: Sprint Dashboard"
git remote add origin https://github.com/YOUR_ORG/sprint-dashboard.git
git push -u origin main
```
