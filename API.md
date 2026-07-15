# API Specification: CampusVerse AI Pro

All API routes live under `/api/...` in the Next.js unified single-deploy folder layout.

---

## 🏫 Colleges

### 1. GET `/api/colleges`
Fetches a list of colleges matching search queries and sidebar criteria.

* **Parameters**:
  * `page` (default: `1`)
  * `limit` (default: `20`)
  * `search` (Search query term)
  * `state`, `city`, `type` (Exact filter tags)
  * `feesMax` (Maximum tuition fees)
  * `degreeLevel` (`UG` | `PG` | `PhD`)
* **Response**:
  ```json
  {
    "colleges": [...],
    "pagination": { "total": 102, "page": 1, "totalPages": 6 }
  }
  ```

### 2. GET `/api/colleges/[id]`
Fetches details for a single college using its unique ID or URL slug.

* **Response**: Returns a full college object joined with its `courses`, `placements`, `cutoffs`, `images`, and `reviews` tables.

---

## 🔮 Predictions & Cutoffs

### 1. POST `/api/predictor`
Simulates matching quotas and calculates seat possibilities.

* **Payload**:
  ```json
  {
    "examName": "JEE Main",
    "rank": 5000,
    "category": "General"
  }
  ```
* **Response**:
  ```json
  {
    "results": [
      { "college": {...}, "closingRank": 7500, "status": "Likely" }
    ],
    "recommendations": []
  }
  ```

---

## 💬 Community Forum Q&A

### 1. GET `/api/questions`
* **Parameters**: `collegeId` (Optional), `sortBy` (`recent` | `popular`)
* **Response**: Lists questions complete with joined answers threads.

### 2. POST `/api/questions`
* **Payload**: `{ title, body, collegeId }`
* **Response**: Inserts the new thread. Automatically appends an AI Auto-reply badge answer if the question context references fees or placement package questions.

---

## 👤 User Operations

### 1. POST `/api/auth/register`
* **Payload**: `{ name, email, password }`
* **Response**: User registered securely with password hash validation.

### 2. GET / POST `/api/favorites`
* **GET**: Returns bookmarked universities matching active user session IDs.
* **POST**: `{ collegeId }` toggles bookmark statuses.
