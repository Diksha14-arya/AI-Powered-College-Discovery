import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { queryGemini } from '../../../../lib/ai';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../lib/auth';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { message, sessionId } = await req.json();

    if (!message || !sessionId) {
      return NextResponse.json({ error: 'Message and sessionId are required' }, { status: 400 });
    }

    const userId = session?.user ? (session.user as any).id : null;

    // ─── 1. RATE LIMIT CONTROL ───
    if (userId) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const queryCount = await prisma.chatHistory.count({
        where: {
          userId,
          timestamp: { gte: today }
        }
      });

      if (queryCount >= 30) {
        return NextResponse.json({
          error: 'Daily rate limit reached. You have completed your 30 queries allocation for today.'
        }, { status: 429 });
      }
    }

    // ─── 2. LOCAL DATA RETRIEVAL (RAG CONTEXT) ───
    // Check if the student message references any college name or slug
    let contextData = '';
    const colleges = await prisma.college.findMany({
      select: { id: true, name: true, slug: true, city: true, state: true, feesMin: true, feesMax: true, rating: true, nirfRank: true }
    });

    const matchedCollege = colleges.find(c => 
      message.toLowerCase().includes(c.name.toLowerCase()) || 
      message.toLowerCase().includes(c.slug.toLowerCase()) ||
      (c.city && message.toLowerCase().includes(c.city.toLowerCase()))
    );

    if (matchedCollege) {
      // Fetch dynamic details for the matched college
      const detail = await prisma.college.findUnique({
        where: { id: matchedCollege.id },
        include: { placements: true, courses: true }
      });

      if (detail) {
        contextData = `
College Name: ${detail.name} (${detail.shortName})
Location: ${detail.city}, ${detail.state}
NIRF Rank: #${detail.nirfRank}
Rating: ${detail.rating}/5
Annual Tuition Fees: ₹${(detail.feesMin/100000).toFixed(1)}L - ₹${(detail.feesMax/100000).toFixed(1)}L
Courses Offered: ${detail.courses.map(crs => `${crs.name} (${crs.degreeLevel})`).join(', ')}
Placements Avg Package: ${detail.placements?.[0]?.avgPackage ? `${detail.placements[0].avgPackage} LPA` : 'N/A'}
Placements Highest Package: ${detail.placements?.[0]?.highestPackage ? `${detail.placements[0].highestPackage} LPA` : 'N/A'}
Recruiters: ${detail.placements?.[0]?.topRecruiters 
  ? (Array.isArray(detail.placements[0].topRecruiters)
      ? detail.placements[0].topRecruiters.join(', ')
      : detail.placements[0].topRecruiters)
  : 'N/A'}
`;
      }
    }

    // ─── 3. QUERY LLM AGENT ───
    const prompt = `You are a supportive, high-end AI counselor agent on CampusVerse AI discovery platform. Answer college questions factually. Format your reply in short, readable markdown bullet points. Do not make up facts. Reference: ${message}`;
    const reply = await queryGemini(prompt, contextData);

    // ─── 4. LOG HISTORY TO DATABASE ───
    await prisma.chatHistory.createMany({
      data: [
        { userId, sessionId, message, role: 'user' },
        { userId, sessionId, message: reply, role: 'model' }
      ]
    });

    return NextResponse.json({ reply });

  } catch (error: any) {
    console.error('API [AI Chat POST] Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
