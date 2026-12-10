# Supabase Setup for SpectorStudios

Phase 2 requires a Supabase project. Follow these steps:

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **New Project**
3. Name it (e.g. `spectorstudios`), set a password, choose a region
4. Wait for the project to finish provisioning

## 2. Run the database schema

1. In the Supabase dashboard, open **SQL Editor**
2. Click **New query**
3. Copy the contents of `supabase/schema.sql` and paste it
4. Click **Run**

This creates:
- `profiles` – member profiles (name, role, points, verified hours, etc.)
- `certifications` – completed training modules
- `verified_hours` – on-set hours from call sheets
- Row-level security policies
- Trigger to create a profile when a user signs up

## 3. Get your API keys

1. In the dashboard, go to **Settings** → **API**
2. Copy:
   - **Project URL**
   - **anon public** key

## 4. Add keys to your app

1. In the project root, create `.env.local` (copy from `.env.local.example`)
2. Add:

```
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

3. Restart the dev server (`npm run dev`)

On Vercel, add the same two names under Project Settings, Environment Variables (Production), then redeploy. The project URL must be a live Supabase host. If the host does not resolve, the browser shows a network error on sign up.

## 5. Enable Email auth (optional)

By default Supabase has email confirmation. For development you can disable it:

1. Go to **Authentication** → **Providers** → **Email**
2. Turn off "Confirm email" for quicker testing

## 6. Storage bucket for call sheets (optional)

To enable file uploads on the Hours tracker:

1. Run `supabase/storage-setup.sql` in the SQL Editor, **or**
2. In **Storage**, create a new bucket named `call-sheets` and set it to **Public**.

---

After setup you can:
- Sign up at `/signup`
- Log in at `/login`
- View your profile at `/profile`
- See approved members in the Directory (admin must set `is_approved = true` in Supabase for profiles to appear)
