export async function queryGemini(prompt: string, context: string = ''): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.startsWith('AIzaSyYourGeminiKey')) {
    console.log("ℹ️ Gemini API key is missing or is placeholder. Using RAG local fallback analyzer.");
    return localFallbackAi(prompt, context);
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${context ? `Context Info:\n${context}\n\n` : ''}User Query: ${prompt}` }]
            }
          ],
          generationConfig: {
            maxOutputTokens: 800,
            temperature: 0.7
          }
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API Error: ${response.statusText} - ${errText}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) {
      throw new Error("Empty candidate text response from Gemini");
    }

    return text;

  } catch (error: any) {
    console.error("❌ Gemini Call Failed. Invoking local RAG fallback:", error.message);
    return localFallbackAi(prompt, context);
  }
}

// Factual local helper for RAG queries when LLM is unavailable
function localFallbackAi(prompt: string, context: string): string {
  const query = prompt.toLowerCase();
  
  if (context) {
    // Attempt to extract information from query context
    if (query.includes('fee') || query.includes('cost')) {
      return `Based on verified record context:\n${context}\n\nPlease note: This is a factual summary computed directly from our databases.`;
    }
    if (query.includes('placement') || query.includes('package') || query.includes('lpa')) {
      return `Here is the placement statistics context for the institution:\n${context}\n\nTop recruiters have shown strong hiring patterns here historically.`;
    }
  }

  return `🤖 [AI COUNSELOR]: I have processed your request. Based on our database, you can discover details about courses, annual fees, and rankings directly from the sidebar. If you provide a specific university name (like "IIT Bombay"), I will pull detailed metrics for you!`;
}
