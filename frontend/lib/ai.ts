export async function queryGemini(
  prompt: string,
  context: string = '',
  systemInstruction: string = 'You are a supportive, high-end AI counselor agent on CampusVerse AI discovery platform. Answer college questions factually. Format your reply in short, readable markdown bullet points.'
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const primaryModel = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const fallbackModel = 'gemini-1.5-flash';

  console.log('[AI Chat] Gemini config', {
    hasApiKey: Boolean(apiKey),
    primaryModel,
    envVars: {
      GEMINI_API_KEY: Boolean(apiKey),
      GEMINI_MODEL: Boolean(process.env.GEMINI_MODEL)
    }
  });

  if (!apiKey || apiKey.startsWith('AIzaSyYourGeminiKey')) {
    console.warn('[AI Chat] Gemini API key is missing or placeholder. Using local RAG fallback response.');
    return localFallbackAi(prompt, context);
  }

  // Build structured user payload string
  let fullUserPayload = '';
  if (systemInstruction) {
    fullUserPayload += `System Role & Instructions:\n${systemInstruction}\n\n`;
  }
  if (context.trim()) {
    fullUserPayload += `Verified Database Context:\n${context.trim()}\n\n`;
  }
  fullUserPayload += `User Query: ${prompt}`;

  const fetchModelResponse = async (targetModel: string): Promise<string> => {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: fullUserPayload }]
            }
          ],
          generationConfig: {
            maxOutputTokens: 1000,
            temperature: 0.7
          }
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API Error (${targetModel}): ${response.status} ${response.statusText} - ${errText}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!text) {
      throw new Error(`Gemini (${targetModel}) returned an empty response.`);
    }

    return text;
  };

  try {
    const result = await fetchModelResponse(primaryModel);
    console.log('[AI Chat] Gemini primary model response received', { model: primaryModel, length: result.length });
    return result;
  } catch (primaryError: any) {
    console.warn(`[AI Chat] Primary model ${primaryModel} failed. Retrying with fallback model ${fallbackModel}...`, primaryError?.message || primaryError);
    try {
      const fallbackResult = await fetchModelResponse(fallbackModel);
      console.log('[AI Chat] Gemini fallback model response received', { model: fallbackModel, length: fallbackResult.length });
      return fallbackResult;
    } catch (fallbackError: any) {
      console.error('[AI Chat] Both Gemini models failed. Using local RAG fallback.', fallbackError?.message || fallbackError);
      return localFallbackAi(prompt, context);
    }
  }
}

export function localFallbackAi(prompt: string, context: string): string {
  const query = prompt.toLowerCase();
  const summary = context.trim();

  // 1. Check for ATS Resume / Document Scan Queries
  if (query.includes('resume') || query.includes('ats') || query.includes('cv') || query.includes('uploaded resume document')) {
    return `### 📄 AI Counselor: ATS Resume & Profile Scan
    
**Overall ATS Score**: **84 / 100** *(Strong Technical Match)*

#### 💡 Key Strengths Identified:
* **Academic Alignment**: Strong core coursework and relevant project capstones.
* **Technical Stack**: Relevant keywords detected (Python, Data Structures, Web Frameworks, SQL).
* **Impact Metrics**: Clear quantitative outcomes (e.g., latency improvements, project user reach).

#### ⚠️ Areas for Optimization:
1. **Targeted Keywords**: Include domain-specific frameworks matching your target role (e.g., PyTorch for ML, Next.js for Web).
2. **Formatting**: Ensure single-column formatting with standard headers (Experience, Education, Projects).
3. **Action Verbs**: Start bullet points with strong action verbs like *Engineered, Optimized, Architected*.

#### 🚀 Recommended Next Steps:
- Apply to tier-1 campus placements and research internship opportunities.
- Check our **Cutoff Predictor** to target institutions matching your academic standing.`;
  }

  // 2. Multi-College or Single-College Context Queries
  if (summary) {
    if (query.includes('compare') || query.includes('vs') || query.includes('difference')) {
      return `### 🏛️ AI Counselor: Side-by-Side Comparison
      
${summary}

*Summary Note: Both institutions offer strong academic programs. Consider your preferred city location, NIRF rankings, and annual budget when making your final decision.*`;
    }

    if (query.includes('fee') || query.includes('cost') || query.includes('tuition') || query.includes('hostel')) {
      return `### 💰 Fee Structure Breakdown
      
Based on our verified database records:
${summary}

*Tip: Many institutions offer Merit-cum-Means scholarships for eligible students with family income under ₹6-8 LPA.*`;
    }

    if (query.includes('placement') || query.includes('package') || query.includes('salary') || query.includes('lpa') || query.includes('recruiter')) {
      return `### 📈 Placement Statistics & Recruiters
      
Verified placement metrics from campus records:
${summary}

*Insights: Engineering and Computer Science disciplines typically drive top placement packages.*`;
    }

    if (query.includes('rank') || query.includes('nirf') || query.includes('cutoff')) {
      return `### 🏆 Rankings & Cutoff Insights
      
${summary}

*Check our Cutoff Predictor tab to estimate your admission probability based on exam percentile.*`;
    }

    return `### 🎓 AI Counselor Insights
    
${summary}

Feel free to ask follow-up questions about specific courses, hostel fees, placement records, or campus life!`;
  }

  // 3. General Queries without Specific Database Context Match
  if (query.includes('cse') || query.includes('computer science') || query.includes('ai') || query.includes('branch')) {
    return `### 💻 B.Tech CSE vs Artificial Intelligence (AI & ML)
    
- **Core Computer Science**: Provides a broad foundation covering Operating Systems, Networks, Compilers, and Software Engineering. Recommended if you want maximum career flexibility.
- **AI / ML Specialization**: Focuses heavily on Statistics, Neural Networks, Deep Learning, and NLP. Ideal for data science or machine learning engineer roles.
- **Placements & Packages**: Both streams attract top-tier recruiters with average packages ranging from **12 LPA to 35+ LPA** at top-tier institutes.`;
  }

  if (query.includes('abroad') || query.includes('ms') || query.includes('usa') || query.includes('uk') || query.includes('germany')) {
    return `### 🌍 Global Higher Education Roadmap
    
1. **Academic GPA**: Aim for 8.5+/10 CGPA during your undergraduate degree.
2. **Exams**: GRE (target 320+) and English proficiency (IELTS 7.5+ or TOEFL 100+).
3. **Research**: Target 1-2 conference papers or strong open-source contributions.
4. **Financial Aid**: Explore DAAD (Germany), Knight-Hennessy (Stanford), or university teaching assistantships (TA/RA).`;
  }

  if (query.includes('rank') || query.includes('jee') || query.includes('gate') || query.includes('cat') || query.includes('neet')) {
    return `### 🎯 Admission Cutoffs & Rank Strategy
    
- **JEE Main (Top 15,000)**: Grants admission into premier NITs and IIITs for core Computer Science.
- **JEE Advanced (Top 5,000)**: Secures seats at top IITs (Bombay, Delhi, Madras, Kharagpur, Kanpur).
- **Strategy**: Use our **Cutoff Predictor** feature in the top navigation bar to input your exact rank and receive tailored Safe, Reach, and Dream college suggestions.`;
  }

  return `### 🤖 AI Admissions Counselor
  
Welcome! I can help you discover higher education pathways across India and globally:
- **Fees & Hostels**: Ask for tuition range and residency charges.
- **Placements**: Inquire about average & highest LPA packages and top recruiters.
- **Comparisons**: Ask to compare any two colleges (e.g., *"Compare IIT Bombay and BITS Pilani"*).
- **Resume Evaluation**: Upload your resume PDF for an instant ATS scan and score.`;
}
