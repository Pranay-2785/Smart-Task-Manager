# Smart Task Manager

A complete, production-quality full-stack **MERN** task management SaaS application built as part of the **Software Developer Intern technical assessment for Frigga Cloud Labs**.

Smart Task Manager enables students, developers, and professionals to organize daily activities, prioritize deadlines, filter and search tasks against a live MongoDB backend, and track productivity through an interactive analytics dashboard.

---

## 1. Project Overview

Smart Task Manager provides secure, user-scoped task management with:

- Complete JWT-based authentication (`register`, `login`, `me`, profile update, password change)
- Full task CRUD operations with MongoDB/Mongoose persistence
- Backend-powered search, multi-facet filtering, priority-rank sorting, and pagination
- Live dashboard statistics calculated through MongoDB aggregation pipelines (no hardcoded data)
- Modern, responsive SaaS interface with Light and Dark modes, interactive Recharts visualizations, toast notifications, loading states, and confirmation dialogs
- Automated backend API test suite using Jest, Supertest, and `mongodb-memory-server`

---

## 2. Problem Statement

People juggling coursework, software projects, work deliverables, and personal goals often struggle with fragmented to-do lists that lack urgency visibility, deadline tracking, and clear progress feedback. Smart Task Manager solves this by providing a centralized, private workspace where every user can structure work by **priority**, **status**, **category**, and **due date**, surface overdue items immediately, and monitor completion progress in real time.

---

## 3. Features

### Authentication & Security
- User registration with Full Name, Email, Password, and Confirm Password validation
- Secure login with JWT token generation and expiration
- Password hashing using `bcryptjs` (10 salt rounds)
- Duplicate email prevention (`409 Conflict`)
- Protected frontend routes and Express authentication middleware
- Strict per-user ownership checks (users cannot view, update, or delete another user's tasks)
- Centralized error handling and safe error responses (passwords are never exposed)
- Environment-based CORS configuration

### Interactive Dashboard
- Dynamic MongoDB statistics:
  - Total Tasks
  - Completed Tasks
  - Pending Tasks
  - In Progress Tasks
  - Overdue Tasks
- Task completion percentage progress bar
- Interactive Status Distribution donut chart (Recharts)
- Priority Distribution bar chart (Recharts)
- Category breakdown quick-filter cards
- Overdue Tasks alert panel
- Recent Tasks feed and Upcoming Deadlines panel
- Quick Add Task modal

### Task Management (CRUD)
- Create tasks with Title, Description, Priority (`Low`, `Medium`, `High`), Status (`Pending`, `In Progress`, `Completed`), Category (`Personal`, `Education`, `Work`, `Projects`, `Others`), and Due Date
- View individual task details in a modal
- Edit any task field
- One-click mark complete / mark pending toggle (`PATCH /api/tasks/:id/status`)
- Delete tasks with a confirmation dialog

### Filtering, Search & Sorting (Backend-Powered)
- Debounced search by title (regex-escaped on the backend)
- Filter by Status, Priority, Category, and Due Date (`Overdue`, `Due Today`, `Upcoming`, or specific date)
- Sort by Newest, Oldest, Priority (High → Low / Low → High using numeric rank aggregation), and Due Date (Soonest / Latest)
- Grid view and List view toggle
- Pagination controls and URL-synced filters
- Empty states, loading states, and toast notifications

### Profile & Preferences
- View account information and personal completion summary
- Update display name (`PUT /api/auth/me`)
- Change password (`PUT /api/auth/password`)
- Persistent Light / Dark mode toggle

---

## 4. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, React Router DOM v6, Axios, Tailwind CSS v3, Lucide React, Recharts, React Hot Toast |
| **Backend** | Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `dotenv`, `express-validator`, `cors` |
| **Database** | MongoDB / MongoDB Atlas |
| **Testing** | Jest, Supertest, `mongodb-memory-server` |
| **Tooling** | Git, GitHub, VS Code, Code0 VS Code Extension |

---

## 5. Architecture Overview

```mermaid
flowchart LR
    subgraph Client ["Frontend (React + Vite :5173)"]
        UI["Pages & Components\n(Dashboard, Tasks, Profile, Auth)"]
        CTX["AuthContext & ThemeContext"]
        SVC["Axios Services\n(JWT Interceptor)"]
        UI --> CTX --> SVC
    end

    subgraph Server ["Backend (Node.js + Express :5000)"]
        APP["Express App + CORS"]
        AUTH["Auth Middleware (JWT)"]
        VAL["express-validator Rules"]
        CTRL["Controllers\n(authController, taskController)"]
        ERR["Centralized Error Middleware"]
        APP --> AUTH --> VAL --> CTRL --> ERR
    end

    subgraph DB ["Database Layer"]
        MONGO[("MongoDB Atlas\n(Users & Tasks Collections)")]
    end

    SVC -- "REST API (JSON + Bearer Token)" --> APP
    CTRL -- "Mongoose ODM / Aggregations" --> MONGO
```

---

## 6. Project Folder Structure

```text
smart-task-manager/
├── .gitignore
├── README.md
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── validators/
│   │   ├── authValidator.js
│   │   └── taskValidator.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── tests/
│   │   ├── setup.js
│   │   ├── auth.test.js
│   │   └── tasks.test.js
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── AppLayout.jsx
    │   │   ├── ConfirmDialog.jsx
    │   │   ├── Loading.jsx
    │   │   ├── Navbar.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   ├── Sidebar.jsx
    │   │   ├── StatCard.jsx
    │   │   ├── TaskCard.jsx
    │   │   ├── TaskDetailModal.jsx
    │   │   └── TaskForm.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── ThemeContext.jsx
    │   ├── hooks/
    │   │   ├── useAuth.js
    │   │   └── useDebounce.js
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   ├── Login.jsx
    │   │   ├── NotFound.jsx
    │   │   ├── Profile.jsx
    │   │   ├── Register.jsx
    │   │   └── Tasks.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   ├── authService.js
    │   │   └── taskService.js
    │   ├── utils/
    │   │   ├── constants.js
    │   │   ├── dateUtils.js
    │   │   └── taskStyles.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── .env.example
```

---

## 7. Installation Instructions

### Prerequisites
- Node.js v18 or higher (tested on v24)
- npm v9 or higher
- A MongoDB Atlas cluster (recommended) or local MongoDB instance

### Install Dependencies

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/smart-task-manager.git
cd smart-task-manager

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

---

## 8. Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

> **Security Note:** Never commit `.env` files or real credentials to GitHub. Both `.env` files are excluded via `.gitignore`.

---

## 9. Running Frontend and Backend

Open two terminals from the `smart-task-manager` directory:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend App (`http://localhost:5173`):**
```bash
cd frontend
npm run dev
```

For a production frontend build:
```bash
cd frontend
npm run build
npm run preview
```

---

## 10. API Documentation

Base URL: `http://localhost:5000/api`

Protected routes require the HTTP header:
```http
Authorization: Bearer <your_jwt_token>
```

### Health Check

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Verify the API server is running |

### Authentication Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new user (`name`, `email`, `password`, `confirmPassword`) |
| `POST` | `/auth/login` | Public | Authenticate user and return JWT (`email`, `password`) |
| `GET` | `/auth/me` | Private | Retrieve the authenticated user's profile |
| `PUT` | `/auth/me` | Private | Update the authenticated user's display name |
| `PUT` | `/auth/password` | Private | Change password (`currentPassword`, `newPassword`, `confirmNewPassword`) |

### Task Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/tasks/stats` | Private | Get aggregated dashboard statistics, distributions, recent tasks, upcoming deadlines, and overdue list |
| `GET` | `/tasks` | Private | List user's tasks with query filters: `search`, `status`, `priority`, `category`, `dueDate`, `sort`, `page`, `limit` |
| `GET` | `/tasks/:id` | Private | Get a single task owned by the authenticated user |
| `POST` | `/tasks` | Private | Create a new task |
| `PUT` | `/tasks/:id` | Private | Update an existing task |
| `PATCH` | `/tasks/:id/status` | Private | Update only a task's status (`Pending`, `In Progress`, `Completed`) |
| `DELETE` | `/tasks/:id` | Private | Delete a task |

### Query Parameters for `GET /api/tasks`
- `search`: Case-insensitive title search
- `status`: `Pending` | `In Progress` | `Completed`
- `priority`: `Low` | `Medium` | `High`
- `category`: `Personal` | `Education` | `Work` | `Projects` | `Others`
- `dueDate`: `overdue` | `today` | `upcoming` | `YYYY-MM-DD`
- `sort`: `newest` | `oldest` | `priority_high` | `priority_low` | `due_date` | `due_date_desc`
- `page`: Page number (default: `1`)
- `limit`: Results per page (default: `12`, max: `100`)

---

## 11. Screenshots

> Add screenshots of your running application here before submitting:

| View | Screenshot |
| --- | --- |
| Login / Register Page | `![Auth Page](./docs/screenshots/auth.png)` |
| Dashboard (Light Mode) | `![Dashboard Light](./docs/screenshots/dashboard-light.png)` |
| Dashboard (Dark Mode) | `![Dashboard Dark](./docs/screenshots/dashboard-dark.png)` |
| Tasks Page (Filters & Grid) | `![Tasks Page](./docs/screenshots/tasks.png)` |
| Task Form Modal | `![Task Modal](./docs/screenshots/task-form.png)` |
| Profile & Settings | `![Profile Page](./docs/screenshots/profile.png)` |

---

## 12. Testing Instructions

The backend includes automated integration tests written with **Jest**, **Supertest**, and **`mongodb-memory-server`** (no external database required to run tests).

```bash
cd backend
npm test
```

### Workflows Covered by Tests
1. User registration (password hashing, JWT returned, password omitted)
2. Duplicate email registration rejection (`409`)
3. Invalid registration input and mismatched passwords (`400`)
4. User login with valid credentials (`200`)
5. Invalid login credentials rejection (`401`)
6. Unauthenticated access rejection (`401`) on `/api/auth/me` and `/api/tasks/*`
7. Profile fetch, display name update, and password change
8. Task creation, single retrieval, update, status patch, and deletion
9. Invalid ObjectId (`400`), missing task (`404`), and invalid payload validation (`400`)
10. Cross-user isolation (`403` when accessing another user's task)
11. Search, status, priority, category, overdue, and today filtering
12. Priority-rank sorting (`High` → `Medium` → `Low`) and due-date sorting
13. Dynamic MongoDB aggregation statistics (`GET /api/tasks/stats`)

---

## 13. Code0 AI Development Experience

> Completed sections record CodeZero sessions and independent verification. Complete the remaining sections only after using CodeZero for those activities.

### 1. Understanding Project Architecture
- **Goal / Prompt Used:** “Analyze this repository’s architecture. Trace how a task moves from the React UI through the Express routes and controller to MongoDB. Cite the relevant files. Don’t edit anything.”
- **Code0 Suggestion / Output:** “React UI (`Tasks.jsx`) → `taskService` (calls `api`) → Express route (`taskRoutes`, protected by `authMiddleware`) → controller (`taskController`) → Mongoose `Task` model → MongoDB (via connection defined in `db.js`).”
- **Independent Verification & Outcome:** Verified the flow in `frontend/src/pages/Tasks.jsx`, `frontend/src/services/taskService.js`, `frontend/src/services/api.js`, `backend/app.js`, `backend/routes/taskRoutes.js`, `backend/middleware/authMiddleware.js`, `backend/controllers/taskController.js`, `backend/models/Task.js`, `backend/server.js`, and `backend/config/db.js`. For task creation, the UI calls `taskService.createTask`, Axios posts to `/tasks` with the stored bearer token, the protected route validates the request and invokes `createTask`, and the controller calls `Task.create` with the authenticated user's ID. `server.js` connects to MongoDB through `config/db.js` before starting Express.

### 2. Developing Reusable React Components
- **Goal / Prompt Used:** “Review `TaskCard.jsx`, `TaskDetailModal.jsx`, `TaskForm.jsx`, and their call sites. Identify one genuine opportunity to improve reusability, citing the code. Propose the smallest refactor and any behavior risks. Don’t edit files yet.”
- **Code0 Suggestion / Output:** CodeZero found repeated badge `<span>` markup in `TaskCard.jsx` and `TaskDetailModal.jsx` and suggested a reusable component that accepts a label and classes.
- **Independent Verification & Outcome:** Confirmed both components used the shared badge class helpers but repeated the badge element markup. Added `frontend/src/components/Badge.jsx` and replaced the repeated status, priority, and category badge spans while retaining their existing labels and class strings. The overdue badge remains unchanged because it has distinct icon markup. `cd frontend && npm run build` passed; Vite emitted a chunk-size advisory.

### 3. Creating REST API Endpoints
- **Goal / Prompt Used:** _[Document the actual prompt used for Express routes/controllers/validators]_
- **Code0 Suggestion / Output:** _[Summarize the endpoint logic or middleware suggested]_
- **Independent Verification & Outcome:** _[Note how you tested status codes, validation, and authorization]_

### 4. Integrating MongoDB
- **Goal / Prompt Used:** _[Document the actual prompt used for Mongoose schemas, indexes, or aggregations]_
- **Code0 Suggestion / Output:** _[Summarize the schema/query guidance Code0 provided]_
- **Independent Verification & Outcome:** _[Note how you verified queries, indexes, and stats against MongoDB]_

### 5. Debugging and Testing
- **Goal / Prompt Used:** “Review the backend task tests and validators. Identify one meaningful edge case that isn’t tested, citing the relevant files. Don’t edit anything yet.”
- **Code0 Suggestion / Output:** CodeZero identified missing tests for pagination boundaries (`page` and `limit`) in `backend/tests/tasks.test.js`, pointing to the rules in `backend/validators/taskValidator.js`.
- **Independent Verification & Outcome:** The validator already rejects out-of-range and non-integer values with HTTP 400, so CodeZero's claim that invalid values would pass through to the controller was not accurate. Added tests for invalid page/limit values and the valid minimum and maximum limits without changing production code. `cd backend && npm test -- --runTestsByPath tests/tasks.test.js` passed (1 suite, 8 tests).

---

## 14. License

Developed for the Frigga Cloud Labs Software Developer Intern technical assessment.
