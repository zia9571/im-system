# Deploying I&M System to Vercel + Supabase

This guide walks you through deploying the I&M System for free using Vercel (hosting) and Supabase (database).

---

## Step 1: Set Up Supabase (Free Database)

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **"New Project"**
3. Fill in:
   - **Project name**: `im-system` (or anything you want)
   - **Database password**: Choose a strong password (save this somewhere!)
   - **Region**: Pick the one closest to you
4. Wait for the project to be created (takes about 1 minute)
5. Go to **Settings** (gear icon) > **Database**
6. Scroll down to **Connection string** > **URI**
7. Copy the connection string — it looks like:
   ```
   postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
   ```
8. Replace `[password]` in the string with your actual database password
9. **Important**: Change the port from `6543` to `5432` if you see `6543`, or use the "Direct connection" string instead of the "Pooler" one for Drizzle compatibility

---

## Step 2: Push Your Database Tables to Supabase

You need to create the database tables in Supabase. Do this from your local computer:

1. Open a terminal in the project folder
2. Run:
   ```bash
   DATABASE_URL="your-supabase-connection-string-here" npx drizzle-kit push
   ```
3. This creates all the tables (users, sessions, departments, issues, projects, etc.)

---

## Step 3: Upload Code to GitHub

1. Create a new repository on [github.com](https://github.com)
2. In your project folder, run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
   git push -u origin main
   ```

---

## Step 4: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign up with your GitHub account
2. Click **"Add New"** > **"Project"**
3. Import your GitHub repository
4. In the configuration screen:
   - **Framework Preset**: Select "Other"
   - **Build Command**: `npx vite build` (should auto-detect from vercel.json)
   - **Output Directory**: `dist/public` (should auto-detect from vercel.json)
5. Click **"Environment Variables"** and add these:
   
   | Name | Value |
   |------|-------|
   | `DATABASE_URL` | Your Supabase connection string from Step 1 |
   | `SESSION_SECRET` | Any random string (e.g., generate one at [randomkeygen.com](https://randomkeygen.com)) |
   | `NODE_ENV` | `production` |

6. Click **"Deploy"**
7. Wait for the build to finish — your app will be live at `your-project.vercel.app`!

---

## Step 5: Create Your Account

1. Go to your live app URL (e.g., `your-project.vercel.app`)
2. Click **"Get Started"** or **"Sign In"**
3. Click **"Don't have an account? Register"**
4. Create your username and password
5. You're in!

---

## Updating Your App

Whenever you push changes to your GitHub repository, Vercel automatically rebuilds and deploys:

```bash
git add .
git commit -m "Updated something"
git push
```

---

## Troubleshooting

### "Database connection error"
- Double-check your `DATABASE_URL` in Vercel's Environment Variables
- Make sure you replaced `[password]` with your actual password
- Try using the "Direct connection" string from Supabase (not the pooler one)

### "Session not working" / "Keeps logging out"
- Make sure `SESSION_SECRET` is set in Vercel's Environment Variables
- Make sure it's the same value every time (don't change it after deploying)

### "Tables don't exist"
- Run `DATABASE_URL="your-connection-string" npx drizzle-kit push` from your local machine again

### "Build failed"
- Check the Vercel build logs for specific errors
- Make sure all dependencies are in `package.json`

---

## Cost Summary

- **Vercel**: Free tier includes 100GB bandwidth/month, unlimited deployments
- **Supabase**: Free tier includes 500MB database, 50,000 monthly active users
- **Total monthly cost: $0**
