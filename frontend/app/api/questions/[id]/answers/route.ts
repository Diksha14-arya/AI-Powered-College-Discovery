import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../../lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized. Please sign in to answer questions.' }, { status: 401 });
    }

    const { id } = await params;
    const { body } = await req.json();

    if (!body) {
      return NextResponse.json({ error: 'Answer body cannot be empty' }, { status: 400 });
    }

    const answer = await prisma.answer.create({
      data: {
        body,
        questionId: id,
        userId: (session.user as any).id
      },
      include: {
        user: { select: { name: true } }
      }
    });

    return NextResponse.json(answer, { status: 201 });

  } catch (error: any) {
    console.error('API [Answers POST] Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
