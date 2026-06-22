# PlaceTrack — Placement Management System

A full-stack campus placement management system built with **Next.js 14**, **Supabase**, and **Tailwind CSS**, ready to deploy on **Vercel**.

---

## Features

- **Dashboard** — Live stats: total students, placement rate, active drives, applications
- **Students** — Add, edit, filter by department/status; mark as placed
- **Companies** — Manage company profiles with industry and website
- **Drives** — Create placement drives with eligibility, package, slots, and status tracking
- **Applications** — Track every application with status pipeline (applied → shortlisted → interview → selected/rejected)
- **Reports** — Visual charts: placements by department, application status pie, package comparison
- **Auth** — Supabase Auth with role-based access (admin / student)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Deployment | Vercel |

---

## Setup Guide

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be ready
3. Go to **SQL Editor** and run the entire contents of `supabase-schema.sql`
4. Go to **Settings → API** and copy:
   - `Project URL`
   - `anon public` key

### 2. Configure Environment Variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

### Option A — Vercel CLI

```bash
npm install -g vercel
vercel
```

Follow the prompts. When asked about environment variables, add both Supabase vars.

### Option B — Vercel Dashboard

1. Push this project to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project**
3. Import your GitHub repository
4. In **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Click **Deploy**

### After Deploying

Go to your Supabase project → **Authentication → URL Configuration** and add your Vercel domain to:
- **Site URL**: `https://your-app.vercel.app`
- **Redirect URLs**: `https://your-app.vercel.app/**`

---

## First Login

1. Visit your app and click **Register**
2. Create an account with role **Admin / Placement Officer**
3. Check your email for the confirmation link
4. Log in and start adding companies, drives, and students

---

## Project Structure

```
placement-management/
├── app/
│   ├── auth/           # Login & Register pages
│   ├── dashboard/      # Overview with stats
│   ├── students/       # Student management
│   ├── companies/      # Company management
│   ├── drives/         # Placement drive management
│   ├── applications/   # Application tracking
│   └── reports/        # Analytics & charts
├── components/
│   ├── layout/         # Sidebar
│   └── forms/          # Modal forms for CRUD
├── lib/
│   └── supabase/       # Client & server Supabase clients
├── types/              # TypeScript interfaces
├── middleware.ts        # Auth route protection
└── supabase-schema.sql # Run this in Supabase SQL Editor
```
