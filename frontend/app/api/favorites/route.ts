import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const favorites = await prisma.favorite.findMany({
      where: { userId: (session.user as any).id },
      include: {
        college: {
          select: {
            id: true,
            slug: true,
            name: true,
            city: true,
            state: true,
            imageUrl: true,
            rating: true,
            feesMin: true,
            feesMax: true
          }
        }
      }
    });

    return NextResponse.json(favorites);

  } catch (error: any) {
    console.error('API [Favorites GET] Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized. Sign in to bookmark favorite colleges.' }, { status: 401 });
    }

    const { collegeId } = await req.json();
    if (!collegeId) {
      return NextResponse.json({ error: 'Missing collegeId' }, { status: 400 });
    }

    const userId = (session.user as any).id;

    // Toggle favorite logic: delete if already favorited, else create
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_collegeId: { userId, collegeId }
      }
    });

    if (existing) {
      await prisma.favorite.delete({
        where: {
          userId_collegeId: { userId, collegeId }
        }
      });
      return NextResponse.json({ favorited: false, message: 'Removed from favorites' });
    }

    const favorite = await prisma.favorite.create({
      data: { userId, collegeId }
    });

    return NextResponse.json({ favorited: true, favorite, message: 'Saved to favorites' });

  } catch (error: any) {
    console.error('API [Favorites POST] Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
