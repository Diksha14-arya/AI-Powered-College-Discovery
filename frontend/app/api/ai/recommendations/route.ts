import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      // Return general featured colleges if not authenticated
      const featured = await prisma.college.findMany({
        take: 3,
        orderBy: { rating: 'desc' }
      });
      return NextResponse.json(featured);
    }

    const userId = (session.user as any).id;

    // Fetch student's favorited colleges to determine preferred states/cities
    const favorites = await prisma.favorite.findMany({
      where: { userId },
      include: { college: true }
    });

    const favoriteStates = favorites.map(f => f.college.state).filter(Boolean);
    const favoriteTypes = favorites.map(f => f.college.type).filter(Boolean);

    // Build matching query
    const where: any = {
      id: { notIn: favorites.map(f => f.collegeId) } // Suggest colleges they haven't favorited yet
    };

    if (favoriteStates.length > 0) {
      where.state = { in: favoriteStates };
    }
    if (favoriteTypes.length > 0) {
      where.type = { in: favoriteTypes };
    }

    let recommended = await prisma.college.findMany({
      where,
      take: 3,
      orderBy: {
        nirfRank: 'asc'
      }
    });

    // Fallback: If no overlapping matches, return top rank institutions
    if (recommended.length === 0) {
      recommended = await prisma.college.findMany({
        where: {
          id: { notIn: favorites.map(f => f.collegeId) }
        },
        take: 3,
        orderBy: { nirfRank: 'asc' }
      });
    }

    return NextResponse.json(recommended);

  } catch (error: any) {
    console.error('API [Recommendations GET] Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
