# CollegeCompass — Indian College Discovery & Support Platform (MVP)

CollegeCompass is a modern, premium web platform designed to support students in discovering, comparing, and deciding on Indian college admissions. It features interactive 3D elements, an AI recommendation counselor, cutoff-based rank predictors, student reviews/sentiment analysis, and discussion forums.

## Technology Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS, Recharts, Lucide-React
- **Backend**: Node.js, Express, TypeScript, Prisma ORM
- **Database**: SQLite (local development, configured for PostgreSQL compatibility)

---

## Directory Structure

```
/
├── backend/            # Express REST API Server & Database migrations/seeding
└── frontend/           # Next.js 16 Client App
```

---

## Getting Started

### 1. Prerequisites

Make sure you have Node.js (v18+) and npm installed.

### 2. Backend Setup

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example`:
   ```bash
   copy .env.example .env
   ```
4. Reset, migrate, and seed the database with over 190+ institutions:
   ```bash
   npm run db:reset && npm run db:seed
   ```
5. Start the backend developer server:
   ```bash
   npm run dev
   ```
   The API will be available at `http://localhost:5000`.

### 3. Frontend Setup

1. Navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   The application will be reachable at `http://localhost:3000`.

---

## Key Platform Features

1. **College Listings & Discovery**: Paginated list of colleges with filters by geographic region, state, funding class, maximum fees, and program courses.
2. **Dynamic Detail Page**: Dynamic details page displaying institutional details, fee charts, placements metrics (3-year trends), admissions helpline, and virtual 3D tour blocks.
3. **AI Predictor Tool**: Predicts entry chances into Safe, Reach, and Dream brackets using previous years' actual JEE Main, JEE Advanced, GATE, NEET, and CAT closing ranks.
4. **Compare Side-by-Side**: Compare up to 3 colleges side-by-side with shareable URL state parameters.
5. **Student Discussion Forum**: Threaded Q&A discussion board supporting asking questions and posting answers.
