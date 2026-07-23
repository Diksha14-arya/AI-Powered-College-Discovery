import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { queryGemini } from '../../../../lib/ai';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../lib/auth';

function logStep(step: string, details?: unknown) {
  console.log(`[AI Chat] ${step}`, details ?? '');
}

export async function POST(req: NextRequest) {
  let message = '';
  let sessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  let userId: string | null = null;
  let reply = '';

  try {
    logStep('API called');

    let body: any = {};
    try {
      body = await req.json();
    } catch (parseError) {
      logStep('Invalid request body', parseError);
      return NextResponse.json({ error: 'Invalid request body. Please send valid JSON.' }, { status: 400 });
    }

    message = typeof body.message === 'string' ? body.message.trim() : '';
    sessionId = typeof body.sessionId === 'string' && body.sessionId.trim()
      ? body.sessionId
      : sessionId;

    logStep('Incoming message', { message, sessionId });

    let session: any = null;
    try {
      session = await getServerSession(authOptions);
      userId = session?.user ? (session.user as any).id : null;
      logStep('Session resolved', { hasSession: Boolean(session), userId });
    } catch (authError) {
      logStep('Authentication lookup failed; continuing as guest', authError);
    }

    if (!message) {
      logStep('Rejected: missing message');
      return NextResponse.json({ error: 'Invalid request body. Please provide a message.' }, { status: 400 });
    }

    if (userId) {
      try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const queryCount = await prisma.chatHistory.count({
          where: {
            userId,
            timestamp: { gte: today }
          }
        });

        logStep('Rate limit check', { queryCount });

        if (queryCount >= 30) {
          return NextResponse.json({
            error: 'Daily rate limit exceeded. You have completed your 30 queries allocation for today.'
          }, { status: 429 });
        }
      } catch (rateLimitError) {
        logStep('Rate limit lookup failed; continuing without rate limiting', rateLimitError);
      }
    } else {
      logStep('Guest user detected; continuing without rate limit');
    }

    let contextData = '';
    try {
      const colleges = await prisma.college.findMany({
        select: {
          id: true,
          name: true,
          shortName: true,
          slug: true,
          city: true,
          state: true,
          feesMin: true,
          feesMax: true,
          rating: true,
          nirfRank: true
        }
      });

      const lowerMessage = message.toLowerCase();

      // Find all matching colleges (e.g. for comparisons or explicit mentions)
      const matchedColleges = colleges.filter((c: any) =>
        (c.name && lowerMessage.includes(c.name.toLowerCase())) ||
        (c.shortName && c.shortName.length >= 2 && lowerMessage.includes(c.shortName.toLowerCase())) ||
        (c.slug && lowerMessage.includes(c.slug.toLowerCase())) ||
        (c.city && c.city.length >= 3 && lowerMessage.includes(c.city.toLowerCase()))
      ).slice(0, 3); // cap at 3 for prompt context size

      if (matchedColleges.length > 0) {
        const detailsList = await Promise.all(
          matchedColleges.map((col: any) =>
            prisma.college.findUnique({
              where: { id: col.id },
              include: { placements: true, courses: true }
            })
          )
        );

        contextData = detailsList
          .filter(Boolean)
          .map((detail: any) => {
            const placement = detail.placements?.[0];
            const recruiters = placement?.topRecruiters
              ? Array.isArray(placement.topRecruiters)
                ? placement.topRecruiters.join(', ')
                : placement.topRecruiters
              : 'N/A';

            return `Institution: ${detail.name} (${detail.shortName || 'N/A'})
Location: ${detail.city}, ${detail.state}
NIRF National Rank: #${detail.nirfRank}
Rating: ${detail.rating}/5
Tuition Fees: ₹${(detail.feesMin / 100000).toFixed(1)}L - ₹${(detail.feesMax / 100000).toFixed(1)}L / year
Courses: ${detail.courses.map((crs: any) => `${crs.name} (${crs.degreeLevel})`).join(', ')}
Placements Avg: ${placement?.avgPackage ? `${placement.avgPackage} LPA` : 'N/A'} | Highest: ${placement?.highestPackage ? `${placement.highestPackage} LPA` : 'N/A'}
Top Recruiters: ${recruiters}`;
          })
          .join('\n\n---\n\n');

        logStep('Matched colleges context generated', { count: matchedColleges.length });
      } else {
        // Fallback RAG context: Top NIRF Institutions
        const topColleges = await prisma.college.findMany({
          take: 4,
          orderBy: { nirfRank: 'asc' },
          select: { name: true, shortName: true, city: true, feesMin: true, feesMax: true, nirfRank: true }
        });

        contextData = `Platform Database Overview (Top Institutes):\n` +
          topColleges.map(c => `- ${c.name} (${c.shortName}): NIRF Rank #${c.nirfRank}, Location: ${c.city}, Fees: ₹${(c.feesMin/100000).toFixed(1)}L - ₹${(c.feesMax/100000).toFixed(1)}L`).join('\n');

        logStep('General platform RAG context generated');
      }
    } catch (dbError) {
      logStep('Database context lookup failed; continuing without database context', dbError);
    }

    const systemInstruction = `You are CampusVerse AI, an elite college discovery and study counselor agent. Answer student questions factually based on verified database records. Format responses cleanly using markdown (with ### headings, bold highlights, and bullet points).`;

    logStep('Querying Gemini', { messageLength: message.length, contextLength: contextData.length });
    reply = await queryGemini(message, contextData, systemInstruction);

    if (typeof reply !== 'string' || !reply.trim()) {
      reply = 'Gemini API unavailable. Please try again in a moment.';
    }

    try {
      await prisma.chatHistory.createMany({
        data: [
          { userId, sessionId, message, role: 'user' },
          { userId, sessionId, message: reply, role: 'model' }
        ]
      });
      logStep('Chat history saved');
    } catch (historyError) {
      logStep('Chat history save failed; continuing without history persistence', historyError);
    }

    logStep('Final response ready', { replyLength: reply.length });
    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error('[AI Chat] Fatal error', error);
    return NextResponse.json({
      reply: 'Gemini API unavailable. Please try again in a moment.',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
