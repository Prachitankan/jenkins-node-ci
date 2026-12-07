# Student Task Manager // Academic OS

A modern, student-focused academic task management website built with a monospace Berkeley Mono aesthetic and layered frontend architecture.

---

## 📁 Project Structure

```
student-task-manager/
├── frontend/                     # Full React + Vite Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/           # Header, TaskCard, TaskForm, QuickTerminal, etc.
│   │   ├── pages/                # Dashboard, Tasks, Calendar, Profile, Settings
│   │   ├── services/
│   │   │   ├── api.js            # REST API Client with automatic fallback
│   │   │   ├── taskService.js    # Business logic & metrics calculations
│   │   │   └── storageService.js # LocalStorage backup and JSON export/import
│   │   ├── data/
│   │   │   └── initialTasks.js   # Preloaded academic sample dataset
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── vite.config.js            # Configured with proxy: /api/* -> http://localhost:5000
│   ├── package.json
│   ├── .env                      # API configuration
│   └── .env.example
│
├── backend/                      # Reserved for backend implementation
├── design/                       # Design specification and requirements
├── package.json                  # Root scripts (delegates to frontend)
└── README.md
```

---

## 🚀 Running the Frontend

You can run the frontend either from the root or from `frontend/`:

### Option 1: From the Root
```bash
npm run dev
```

### Option 2: From the `frontend/` folder
```bash
cd frontend
npm run dev
```

The frontend will start at **http://localhost:5173**.

---

## 🔌 Backend Connectivity Specification

The frontend is already configured with an intelligent API client (`frontend/src/services/api.js`).

### How Connectivity Works:
1. **Current State (Frontend Only)**:
   - When the backend is offline, the frontend operates seamlessly in **Standalone / LocalStorage mode**.
   - A badge in the header shows: `[● Mode: Local]`.
   - All tasks, profile changes, and settings persist safely in your browser's `localStorage`.

2. **When the Backend is Started**:
   - The Vite dev server automatically proxies all `/api/*` calls to `http://localhost:5000` (configurable via `VITE_BACKEND_URL`).
   - The frontend automatically detects the server health on launch and switches the badge to: `[● API: Live]`.
   - No frontend code needs to be modified!

### REST Endpoints Expected by Frontend:

| Method | Endpoint | Description | Payload Example |
|---|---|---|---|
| `GET` | `/api/health` | Health check | Returns `{ "status": "ok" }` |
| `GET` | `/api/tasks` | Fetch all tasks | Returns `[{ "id": "task-1", "title": "...", ... }]` |
| `POST` | `/api/tasks` | Create task | Accepts task object, returns created task |
| `PUT` | `/api/tasks/:id` | Update task | Accepts updated fields, returns updated task |
| `DELETE` | `/api/tasks/:id` | Delete task | Returns `{ "success": true }` |
| `GET` | `/api/profile` | Fetch student profile | Returns `{ "name": "...", "major": "...", ... }` |
| `PUT` | `/api/profile` | Update student profile | Accepts updated profile object |

---

## ⌨️ Global Keyboard Shortcuts

- <kbd>N</kbd> — Open Add Task form
- <kbd>/</kbd> — Focus task search bar
- <kbd>T</kbd> — Toggle interactive TUI Terminal
- <kbd>1</kbd> to <kbd>5</kbd> — Switch pages (Dashboard, Tasks, Calendar, Profile, Settings)
- <kbd>Esc</kbd> — Close any open modal or drawer
