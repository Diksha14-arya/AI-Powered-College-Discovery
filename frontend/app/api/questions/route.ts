import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const collegeId = searchParams.get('collegeId') || '';
    const sortBy = searchParams.get('sortBy') || 'recent'; // "recent" | "popular"

    const where: any = {};
    if (collegeId) {
      where.collegeId = collegeId;
    }

    const questions = await prisma.question.findMany({
      where,
      include: {
        user: { select: { name: true } },
        college: { select: { name: true } },
        answers: {
          include: {
            user: { select: { name: true } }
          },
          orderBy: { votes: 'desc' }
        }
      },
      orderBy: sortBy === 'popular' ? { votes: 'desc' } : { createdAt: 'desc' }
    });

    return NextResponse.json(questions);

  } catch (error: any) {
    console.error('API [Questions GET] Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { title, body, collegeId } = await req.json();

    if (!title || !body) {
      return NextResponse.json({ error: 'Title and body are required' }, { status: 400 });
    }

    const question = await prisma.question.create({
      data: {
        title,
        body,
        collegeId: collegeId || null,
        userId: session?.user ? (session.user as any).id : null
      }
    });

    // ─── AI ENHANCEMENT: AUTO-REPLY FAQ RETRIEVAL ───
    // If the question is about fees, placements, or ranking, auto-generate an answer using database facts
    let aiAnswer = null;
    if (collegeId) {
      const college = await prisma.college.findUnique({
        where: { id: collegeId },
        include: { placements: true }
      });

      if (college) {
        const lowerTitle = title.toLowerCase();
        let replyText = '';

        if (lowerTitle.includes('fee') || lowerTitle.includes('cost')) {
          replyText = `Based on our verified database records, the annual tuition fee range at ${college.name} is between ₹${(college.feesMin/100000).toFixed(1)}L and ₹${(college.feesMax/100000).toFixed(1)}L. Additional fees such as hostel accommodation typically average ₹60,000 to ₹1.2L per year depending on room choices.`;
        } else if (lowerTitle.includes('placement') || lowerTitle.includes('package') || lowerTitle.includes('salary')) {
          const stats = college.placements?.[0];
          const recruitersStr = stats
            ? (Array.isArray(stats.topRecruiters)
                ? stats.topRecruiters.join(', ')
                : stats.topRecruiters || '')
            : '';
          replyText = stats 
            ? `According to the latest placement cycle (${stats.year}) at ${college.name}, the average package was ${stats.avgPackage} LPA, with the highest package reaching ${stats.highestPackage} LPA. Top recruiting partners included ${recruitersStr}.`
            : `Verified placement data for the latest batch at ${college.name} is currently illustrative. Average package typically ranges around standard NIRF # ${college.nirfRank} norms.`;
        }

        if (replyText) {
          // Find or create a default Admin/AI bot user
          let aiUser = await prisma.user.findFirst({
            where: { email: 'ai-counselor@campusverse.ai' }
          });

          if (!aiUser) {
            aiUser = await prisma.user.create({
              data: {
                name: 'AI Admission Agent',
                email: 'ai-counselor@campusverse.ai',
                passwordHash: 'ai-bot-account',
                role: 'Admin'
              }
            });
          }

          aiAnswer = await prisma.answer.create({
            data: {
              questionId: question.id,
              userId: aiUser.id,
              body: `🤖 [AI-GENERATED ANSWER] ${replyText}`
            }
          });
        }
      }
    }

    return NextResponse.json({ question, aiAnswer }, { status: 201 });

  } catch (error: any) {
    console.error('API [Questions POST] Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
