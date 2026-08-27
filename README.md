# Full-Stack Personal Portfolio Website 🚀

A modern, responsive, and dynamic personal portfolio application built with a **Python Flask** REST backend, **SQLAlchemy** database layer, and a sleek **Glassmorphic Frontend** with Dark/Light mode, live filtering, and an integrated Admin Management portal.

---

## ✨ Key Features

- **Dynamic Hero & Typing Banner**: Shows current focus, status pills, CTA buttons, and interactive code snippet.
- **Categorized Skills Matrix**: Filterable skills (Frontend, Backend, Database, Tools & DevOps) with proficiency progress bars.
- **Interactive Projects Showcase**:
  - Filter by category (*Full Stack*, *Frontend*, *Backend*, *AI & Data*)
  - Live real-time search
  - Architecture modal deep-dive preview
  - GitHub and live demo links
- **Experience & Education Timeline**: Dual-column milestones for work history and academic background.
- **Live Database-Backed Contact System**:
  - Asynchronous submission to `/api/contact` with instant client-side validation
  - Inquiries are stored in the database (`contact_messages` table)
- **Built-in Admin Dashboard (`/admin`)**:
  - Secure passkey access
  - Read, mark as read/unread, and delete inbound messages
  - Add, edit, and delete portfolio projects
  - Update profile details and social links in real time
- **Dark / Light Theme Toggle**: Persistent theme switching with smooth transitions.
- **Database Flexibility**:
  - Default: Zero-configuration local **SQLite** (`portfolio.db`)
  - Production: **PostgreSQL** or **MySQL** via `DATABASE_URL`

---

## 🏗️ Architecture

```
Frontend (HTML5 / CSS3 / Vanilla JS)
        │
        ▼ (JSON REST API)
Flask Application (Blueprints: /api and /api/admin)
        │
        ▼ (SQLAlchemy ORM)
Database Layer (SQLite / PostgreSQL / MySQL)
```

---

## 🚀 Quick Start (Local Run)

### 1. Activate Environment & Install Dependencies
```bash
# Windows
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

# macOS / Linux
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Populate Database with Initial Data
```bash
python seed.py
```

### 3. Start the Server
```bash
python app.py
```

Visit:
- **Portfolio Website**: [http://127.0.0.1:5000](http://127.0.0.1:5000)
- **Admin Dashboard**: [http://127.0.0.1:5000/admin](http://127.0.0.1:5000/admin) *(Default Key: `portfolio-admin-secret-key`)*

---

## 📡 REST API Documentation

### Public Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health & database connectivity status |
| `GET` | `/api/profile` | Developer profile info and social links |
| `GET` | `/api/projects` | List all projects (`?category=...&search=...`) |
| `GET` | `/api/projects/<id>` | Project architecture details |
| `GET` | `/api/skills` | Categorized skill set |
| `GET` | `/api/timeline` | Career & education timeline milestones |
| `GET` | `/api/stats` | Metrics summary |
| `POST` | `/api/contact` | Submit inquiry form (validates & saves to DB) |

### Admin Endpoints (Requires `X-Admin-Key` header)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/admin/verify` | Authenticate admin secret key |
| `GET` | `/api/admin/messages` | View all customer inquiries |
| `PATCH` | `/api/admin/messages/<id>` | Toggle read status |
| `DELETE` | `/api/admin/messages/<id>` | Delete inquiry |
| `POST` | `/api/admin/projects` | Add new project |
| `PUT` | `/api/admin/projects/<id>` | Update project details |
| `DELETE` | `/api/admin/projects/<id>` | Remove project |
| `PUT` | `/api/admin/profile` | Update profile information |

---

## 🌐 Live Deployment

Comprehensive deployment guides are included in [`DEPLOYMENT_GUIDE.md`](./DEPLOYMENT_GUIDE.md):
- **Render**: One-click deployment via `render.yaml` & `Procfile`
- **Vercel**: Edge deployment via `vercel.json`
- **Heroku**: Python buildpack with Heroku Postgres
