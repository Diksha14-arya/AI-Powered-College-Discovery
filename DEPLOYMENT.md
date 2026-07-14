# CollegeCompass MVP — Deployment Manual

This document outlines the steps to deploy the frontend to **Vercel** and the backend + database to **Railway** (or Render).

---

## 1. Backend & Database Deployment (Railway)

We recommend **Railway** because it supports Node.js services and PostgreSQL database provisioning in one unified panel.

### Step 1: Provision PostgreSQL on Railway
1. Log in to the [Railway Console](https://railway.app).
2. Click **New Project** → **Provision PostgreSQL**.
3. Under the database settings tab, copy the **Connection URL** (looks like `postgresql://postgres:...`).

### Step 2: Deploy the Express API Service
1. Click **New** → **GitHub Repo** and connect your CollegeCompass repository.
2. Under the service configuration panel, set the following environment variables:
   - `DATABASE_URL`: Paste the Connection URL copied in Step 1.
   - `PORT`: `5000` (or leave empty, Railway injects it automatically).
   - `JWT_SECRET`: Generate a secure random string.
   - `OPENAI_API_KEY`: *(Optional)* Add your OpenAI key if enabling the live AI counselor.
3. Update the Prisma configuration:
   - In `backend/prisma/schema.prisma`, change the `provider` from `"sqlite"` to `"postgresql"` if not already done.
   - Update `db.ts` to construct `new PrismaClient()` directly (removing the SQLite adapter).
4. Configure the build commands on Railway:
   - **Build Command**: `npm run build`
   - **Start Command**: `npx prisma migrate deploy && node dist/server.js`
5. Railway will deploy the application and expose a public URL (e.g. `https://collegecompass-api.up.railway.app`).

### Step 3: Run the Seed Script
To populate the database on Railway:
1. From your local command line, run:
   ```bash
   DATABASE_URL="your-production-postgresql-url" npm run db:seed
   ```
   Or run the seed script directly from a custom Railway start task.

---

## 2. Frontend Deployment (Vercel)

### Step 1: Connect Next.js App to Vercel
1. Log in to the [Vercel Console](https://vercel.com).
2. Click **Add New** → **Project** and import your GitHub repository.
3. Set the **Root Directory** option to:
   ```
   frontend
   ```

### Step 2: Configure Environment Variables
1. Under Vercel's environment variables configurations, define:
   - `NEXT_PUBLIC_API_URL`: Set this to your production Railway API service url (e.g. `https://collegecompass-api.up.railway.app`).
2. Click **Deploy**. Vercel will compile and bundle the Next.js App Router project and provision a public SSL domain (e.g. `https://collegecompass.vercel.app`).

---

## 3. Post-Deployment Verification Checklist

1. **REST APIs**: Query `https://<your-api-url>/api/colleges` in browser to verify it returns the paginated data.
2. **Predictor**: Input rankings in the Predictor console and confirm it queries the database successfully.
3. **Discussion Forum**: Submit questions and verify they are stored and fetch correctly on refresh.
4. **Compare**: Create comparisons and check if URLs are fully shareable.
