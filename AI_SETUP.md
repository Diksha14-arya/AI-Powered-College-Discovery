# AI Integrations Setup: CampusVerse AI Pro

This guide outlines setup guidelines for the RAG-driven Student AI Chatbot Counselor.

---

## 🔑 1. Gemini API Keys

1. Sign in to your **Google AI Studio** console.
2. Click **Create API Key**.
3. Add the generated token to your `.env` file under the frontend directory:
   ```env
   GEMINI_API_KEY="AIzaSyYourGeminiKeyHere"
   ```

---

## 🤖 2. Chatbot Prompt Logic

The Student Chatbot integrates a custom context pipeline matching college stats:
1. **Query Matching**: When a message contains a college name or city reference, the handler fetches matching data (tuition fees, rankings, courses, placement statistics) from the database.
2. **Context Injection**: The query facts are dynamically prepended to the user's message.
3. **Response Assembly**: The prompt formats candidates as markdown bullet points using Gemini's `1.5-flash` model.

---

## 🔒 3. Cost Control & Rate Limiting

To keep operations cost-efficient:
* Authenticated users are limited to a maximum of **30 queries per day**.
* Session records are logged under `ChatHistory` mapping role flags (`user` vs `model`) to evaluate token usage progressions over time.
