import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    
    // Pagination parameters
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const skip = (page - 1) * limit;

    // Filters parameters
    const search = searchParams.get('search') || '';
    const state = searchParams.get('state') || '';
    const city = searchParams.get('city') || '';
    const type = searchParams.get('type') || '';
    const maxFees = searchParams.get('feesMax') ? parseInt(searchParams.get('feesMax')!, 10) : null;
    const degreeLevel = searchParams.get('degreeLevel') || '';

    // Build the query where clause
    const where: any = {};

    // Search query matches college name or location
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { shortName: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Exact and contains match filters
    if (state) {
      where.state = state;
    }
    if (city) {
      where.city = city;
    }
    if (type) {
      where.type = type;
    }

    // Fee range filter
    if (maxFees !== null) {
      where.feesMin = { lte: maxFees };
    }

    // Filter by Course degreeLevel relation match
    if (degreeLevel) {
      where.courses = {
        some: {
          degreeLevel: degreeLevel
        }
      };
    }

    // Execute queries in parallel
    const [colleges, total] = await Promise.all([
      prisma.college.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          nirfRank: 'asc'
        },
        select: {
          id: true,
          slug: true,
          name: true,
          shortName: true,
          state: true,
          city: true,
          type: true,
          feesMin: true,
          feesMax: true,
          rating: true,
          imageUrl: true,
          naacGrade: true,
          nirfRank: true,
          isVerifiedData: true
        }
      }),
      prisma.college.count({ where })
    ]);

    return NextResponse.json({
      colleges,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error: any) {
    console.error('API [Colleges GET] Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
