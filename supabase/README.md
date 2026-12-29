# REFILLO — Supabase Backend Setup

## 1. Create a Supabase project
Go to https://supabase.com and create a new PostgreSQL project.

## 2. Run SQL Migrations
In the Supabase SQL Editor (or via Supabase CLI `supabase db push`), run these migrations in order:
1. `supabase/migrations/001_initial_schema.sql` — creates all 10 tables, constraints, triggers, and indexes.
2. `supabase/migrations/002_rls_and_functions.sql` — enables Row Level Security (RLS) on every table and creates atomic RPC functions (`create_shop_with_owner`, `record_sale_atomic`, `adjust_stock_atomic`).

## 3. Configure Frontend Environment
Copy `.env.example` to `.env.local` and paste your **Project URL** and **public `anon` key**:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
```

> **Security**: Never commit `.env.local` and never expose the `service_role` key in frontend code.
