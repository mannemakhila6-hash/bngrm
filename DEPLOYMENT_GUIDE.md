# Full-Stack Portfolio - Live Deployment & Customization Guide

This guide walks you through deploying your personal portfolio live to the web using popular hosting platforms (**Render**, **Vercel**, or **Heroku**) and connecting a production database (**PostgreSQL** on Neon, Supabase, or Render).

---

## Quick Table of Contents
1. [Local Development](#1-local-development)
2. [Deploying to Render (Recommended - Free & Easiest)](#2-deploying-to-render-recommended)
3. [Deploying to Vercel (Serverless Python)](#3-deploying-to-vercel)
4. [Deploying to Heroku](#4-deploying-to-heroku)
5. [Database Options: SQLite vs PostgreSQL vs MySQL](#5-database-options)
6. [Admin Portal & Customization](#6-admin-portal--customization)

---

## 1. Local Development

### Prerequisites
- Python 3.10+ installed

### Step-by-Step Setup:
```bash
# 1. Navigate to the project directory
cd bngrm

# 2. Activate virtual environment (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# (Or on macOS/Linux)
# source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Seed database with initial portfolio data
python seed.py

# 5. Run the development server
python app.py
```

Open your browser and visit:
- **Live Portfolio**: `http://127.0.0.1:5000`
- **Admin Dashboard**: `http://127.0.0.1:5000/admin` (Default key: `portfolio-admin-secret-key`)

---

## 2. Deploying to Render (Recommended)

Render offers free hosting for Python web apps and managed PostgreSQL databases.

### Steps:
1. **Push your code to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Full-Stack Portfolio"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git branch -M main
   git push -u origin main
   ```

2. **Create a Free PostgreSQL Database on Render** *(Optional, or use local SQLite)*:
   - Go to [dashboard.render.com](https://dashboard.render.com/) -> Click **New +** -> **PostgreSQL**.
   - Name it `portfolio-db` and click **Create Database**.
   - Copy the **Internal Database URL** (or External Connection String).

3. **Deploy the Web Service**:
   - On Render Dashboard, click **New +** -> **Web Service**.
   - Connect your GitHub repository.
   - Configure:
     - **Name**: `my-portfolio`
     - **Runtime**: `Python 3`
     - **Build Command**: `pip install -r requirements.txt && python seed.py`
     - **Start Command**: `gunicorn app:app`
   - In **Environment Variables**, add:
     - `FLASK_ENV` = `production`
     - `SECRET_KEY` = *(click Generate or enter a random string)*
     - `ADMIN_KEY` = `your-secure-admin-password`
     - `DATABASE_URL` = *(Paste your PostgreSQL URL from step 2 if using PostgreSQL)*
   - Click **Deploy Web Service**!

Your portfolio is now live at `https://my-portfolio.onrender.com`! 🚀

---

## 3. Deploying to Vercel

Vercel provides blazing fast edge delivery with serverless Python execution.

### Steps:
1. Install Vercel CLI (or connect via GitHub on [vercel.com](https://vercel.com)):
   ```bash
   npm i -g vercel
   vercel
   ```
2. Connect a Cloud Database (e.g. [Neon.tech](https://neon.tech) or [Supabase](https://supabase.com) - both offer free serverless PostgreSQL):
   - Create a free project on Neon/Supabase.
   - Copy your connection string `postgresql://user:pass@host/dbname`.
3. In Vercel Project Settings -> **Environment Variables**:
   - `DATABASE_URL` = `postgresql://...`
   - `ADMIN_KEY` = `your-secure-admin-password`
   - `SECRET_KEY` = `your-random-secret`
4. Deploy! Vercel will automatically use `vercel.json` and build the application.

---

## 4. Deploying to Heroku

```bash
# 1. Login to Heroku CLI
heroku login

# 2. Create app
heroku create my-unique-portfolio-name

# 3. Add free PostgreSQL addon or configure DATABASE_URL
heroku addons:create heroku-postgresql:essential-0

# 4. Set Environment Variables
heroku config:set FLASK_ENV=production ADMIN_KEY=your-secure-admin-password

# 5. Deploy
git push heroku main

# 6. Seed the remote database
heroku run python seed.py
```

---

## 5. Database Options

| Database | Best For | How to Activate |
| :--- | :--- | :--- |
| **SQLite (Default)** | Local dev, single-file zero config | Leave `DATABASE_URL` empty |
| **PostgreSQL** | Production (Render, Supabase, Neon) | Set `DATABASE_URL=postgresql://user:pass@host:5432/db` |
| **MySQL** | Production (AWS RDS, PlanetScale) | Set `DATABASE_URL=mysql+pymysql://user:pass@host:3306/db` |

The SQLAlchemy ORM layer handles query execution automatically across all these database engines without changing any code!

---

## 6. Admin Portal & Customization

### Accessing the Admin Portal:
1. Navigate to `/admin` on your website.
2. Enter your `ADMIN_KEY` (Default: `portfolio-admin-secret-key`).
3. You can:
   - **View & manage customer inquiries** submitted via the Contact Form.
   - **Add new projects** with live preview links, GitHub repos, and custom architecture details.
   - **Edit or delete** existing projects.
   - **Update your profile** name, bio, social media handles, and resume URL in real time.
