# Deployment Guide: CampusVerse AI Pro

This guide outlines step-by-step instructions to deploy the unified Next.js frontend and PostgreSQL database services to production environments.

---

## 1. Database Setup (Render / Railway)

1. Provision a new **PostgreSQL Database** instance on Railway or Render.
2. Copy the **External Database Connection URL**.
3. Apply migrations to initialize schema tables:
   ```bash
   cd frontend
   npx prisma migrate deploy
   ```
4. Populate database records by running the seeding script:
   ```bash
   npm run db:seed
   ```

---

## 2. Web App Deployment (Vercel)

1. Sign in to your **Vercel** dashboard.
2. Click **New Project** and select your repository.
3. In **Build & Development Settings**, configure:
   * **Root Directory**: `frontend`
4. Set up the following **Environment Variables**:
   * `DATABASE_URL` — PostgreSQL connection string.
   * `NEXTAUTH_URL` — Production canonical URL (e.g. `https://your-app.vercel.app`).
   * `NEXTAUTH_SECRET` — Secure cryptographic string (32+ chars) to encrypt session tokens.
   * `GOOGLE_PLACES_API_KEY` — Google Cloud API key for campus geolocations.
   * `GEMINI_API_KEY` — Google Gemini API key for chatbot queries.
5. Click **Deploy**.

---

## 3. Production Verification

* Confirm endpoints like `/api/colleges` and `/api/predictor` return compiled json responses correctly.
* Verify NextAuth sign-in processes work securely over SSL cookies.
