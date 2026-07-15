import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const { examName, rank, category } = await req.json();

    if (!examName || !rank || !category) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const rankNum = parseInt(rank, 10);
    if (isNaN(rankNum)) {
      return NextResponse.json({ error: 'Invalid rank numeric input' }, { status: 400 });
    }

    // 1. Fetch exact matching cutoffs from database
    const exactCutoffs = await prisma.examCutoff.findMany({
      where: {
        examName: examName,
        category: category
      },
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

    // 2. Classify colleges into likely, moderate, tough
    const results = exactCutoffs.map(cutoff => {
      let status: 'Likely' | 'Moderate' | 'Tough' = 'Tough';
      if (cutoff.closingRank >= rankNum * 1.2) {
        status = 'Likely';
      } else if (cutoff.closingRank >= rankNum) {
        status = 'Moderate';
      }

      return {
        college: cutoff.college,
        closingRank: cutoff.closingRank,
        year: cutoff.year,
        status
      };
    });

    // 3. Fallback recommendations if zero exact cutoffs found:
    // Suggest top colleges with similar profiles based on general admission standards
    let recommendations: any[] = [];
    if (results.length === 0) {
      const topColleges = await prisma.college.findMany({
        take: 5,
        orderBy: { nirfRank: 'asc' },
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
      });

      recommendations = topColleges.map(c => ({
        college: c,
        closingRank: null,
        year: 2025,
        status: 'Moderate',
        isAiSuggested: true
      }));
    }

    return NextResponse.json({
      results: results.sort((a, b) => b.closingRank - a.closingRank),
      recommendations
    });

  } catch (error: any) {
    console.error('API [Predictor POST] Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
