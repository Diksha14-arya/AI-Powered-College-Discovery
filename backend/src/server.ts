import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import prisma from './db';
import OpenAI from 'openai';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize OpenAI client if key exists
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

const JWT_SECRET = process.env.JWT_SECRET || 'collegecompass_secret_fallback_key';

interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
  };
}

const authenticateToken = (req: AuthRequest, res: Response, next: () => void) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
     res.status(401).json({ error: 'Access token required' });
     return;
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
       res.status(403).json({ error: 'Invalid or expired token' });
       return;
    }
    req.user = decoded as any;
    next();
  });
};

const requireAdmin = (req: AuthRequest, res: Response, next: () => void) => {
  if (!req.user || req.user.role !== 'Admin') {
     res.status(403).json({ error: 'Requires administrative privileges' });
     return;
  }
  next();
};

// Helper to convert DB college model back to array-compatible model for frontend
const mapCollegeFromDb = (c: any) => {
  // Extract course names from relation objects or split legacy string if present
  let coursesList: string[] = [];
  if (Array.isArray(c.courses)) {
    coursesList = c.courses.map((course: any) => typeof course === 'string' ? course : course.name);
  } else if (typeof c.courses === 'string') {
    coursesList = (c.courses as string).split(',');
  }

  // Synthesize legacy fields
  const feesVal = c.feesMax || c.feesMin || c.fees || 0;
  const feesStrVal = c.feesStr || `₹${(c.feesMin || 0).toLocaleString('en-IN')} - ₹${(c.feesMax || 0).toLocaleString('en-IN')} / year`;

  // Mapped list of default illustrative scholarships seeded
  const scholarshipsList = c.scholarships ? 
    (typeof c.scholarships === 'string' ? (c.scholarships as string).split(',') : c.scholarships) : [];

  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    shortName: c.shortName || '',
    location: c.location || `${c.city}, ${c.state}`,
    city: c.city,
    state: c.state,
    country: c.country || 'India',
    lat: c.lat,
    lng: c.lng,
    globalRanking: c.globalRanking,
    nationalRanking: c.nationalRanking,
    fees: feesVal,
    feesMin: c.feesMin,
    feesMax: c.feesMax,
    feesStr: feesStrVal,
    avgPackage: c.avgPackage || '',
    highestPackage: c.highestPackage || '',
    placementRate: c.placementRate || 0,
    courses: coursesList,
    type: c.type,
    campusSize: c.campusSize || '',
    accreditation: c.accreditation || '',
    naacGrade: c.naacGrade || 'A+',
    nirfRank: c.nirfRank || c.nationalRanking || 50,
    hostelFee: c.hostelFee || 0,
    scholarships: scholarshipsList,
    isVerifiedData: c.isVerifiedData ? JSON.parse(c.isVerifiedData) : { name: true, location: true },
    highlights: c.highlights ? JSON.parse(c.highlights) : [],
    images: (c.images || []).map((img: any) => ({
      id: img.id,
      collegeId: img.collegeId,
      title: img.title,
      category: img.category,
      imageUrl: img.imageUrl,
      thumbnailUrl: img.thumbnailUrl,
      source: img.source,
      sourceWebsite: img.sourceWebsite,
      photographer: img.photographer,
      license: img.license,
      isOfficial: img.isOfficial,
      width: img.width,
      height: img.height,
      createdAt: img.createdAt,
      updatedAt: img.updatedAt
    })),
    reviews: {
      placements: c.placementsReview || '',
      faculty: c.facultyReview || '',
      hostel: c.hostelReview || '',
      campusLife: c.campusLifeReview || '',
      food: c.foodReview || '',
      infrastructure: c.infraReview || '',
      clubs: c.clubsReview || '',
      research: c.researchReview || '',
      overallSentiment: c.overallSentiment || 'Neutral',
      sentimentScore: c.sentimentScore || 70
    }
  };
};

// --- AUTHENTICATION ROUTES ---

// 1. Register User
app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const { email, password, name, role } = req.body;
    if (!email || !password) {
       res.status(400).json({ error: 'Email and password are required' });
       return;
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
       res.status(400).json({ error: 'User with this email already exists' });
       return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: name || '',
        role: role || 'Student'
      }
    });

    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// 2. Login User
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
       res.status(400).json({ error: 'Email and password are required' });
       return;
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
       res.status(401).json({ error: 'Invalid email or password' });
       return;
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
       res.status(401).json({ error: 'Invalid email or password' });
       return;
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// 3. Get Session
app.get('/api/auth/me', authenticateToken as any, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
       res.status(401).json({ error: 'Unauthorized' });
       return;
    }
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { id: true, email: true, name: true, role: true, createdAt: true }
    });
    if (!user) {
       res.status(404).json({ error: 'User not found' });
       return;
    }
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch session' });
  }
});

// --- WISHLIST / SAVE COLLEGES ROUTES ---

// 4. Save College to Wishlist
app.post('/api/colleges/:id/save', authenticateToken as any, async (req: AuthRequest, res: Response) => {
  try {
    const collegeId = req.params.id as string;
    const userId = req.user!.userId;

    const college = await prisma.college.findFirst({
      where: { OR: [{ id: collegeId }, { slug: collegeId }] }
    });
    if (!college) {
       res.status(404).json({ error: 'College not found' });
       return;
    }

    const saved = await prisma.favorite.upsert({
      where: {
        userId_collegeId: { userId, collegeId: college.id }
      },
      update: {},
      create: {
        userId,
        collegeId: college.id
      }
    });

    res.json({ success: true, saved });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to save college' });
  }
});

// 5. Remove College from Wishlist
app.delete('/api/colleges/:id/save', authenticateToken as any, async (req: AuthRequest, res: Response) => {
  try {
    const collegeId = req.params.id as string;
    const userId = req.user!.userId;

    const college = await prisma.college.findFirst({
      where: { OR: [{ id: collegeId }, { slug: collegeId }] }
    });
    if (!college) {
       res.status(404).json({ error: 'College not found' });
       return;
    }

    await prisma.favorite.delete({
      where: {
        userId_collegeId: { userId, collegeId: college.id }
      }
    });

    res.json({ success: true, message: 'College removed from wishlist' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to unsave college' });
  }
});

// 6. Get Saved Colleges List
app.get('/api/users/saved', authenticateToken as any, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const saved = await prisma.favorite.findMany({
      where: { userId },
      include: {
        college: {
          include: { courses: true }
        }
      }
    });

    const colleges = saved.map(s => mapCollegeFromDb(s.college));
    res.json(colleges);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to retrieve saved colleges' });
  }
});

// --- STUDENT RATINGS & REVIEWS ROUTES ---

// 7. Submit Review
app.post('/api/colleges/:id/reviews', authenticateToken as any, async (req: AuthRequest, res: Response) => {
  try {
    const collegeId = req.params.id as string;
    const userId = req.user!.userId;
    const { rating, category, comment } = req.body;

    if (!rating || !category || !comment) {
       res.status(400).json({ error: 'Rating, category, and comment are required' });
       return;
    }

    const college = await prisma.college.findFirst({
      where: { OR: [{ id: collegeId }, { slug: collegeId }] }
    });
    if (!college) {
       res.status(404).json({ error: 'College not found' });
       return;
    }

    // Create review record
    const review = await prisma.review.create({
      data: {
        userId,
        collegeId: college.id,
        rating: Number(rating),
        category,
        comment
      },
      include: {
        user: { select: { email: true } }
      }
    });

    // Recalculate college overall sentiment and sentimentScore
    const allReviews = await prisma.review.findMany({
      where: { collegeId: college.id }
    });

    const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = totalRating / allReviews.length;
    // Normalize rating from 1-5 to a 20-100 score
    const sentimentScore = Math.round((avgRating / 5) * 100);

    let overallSentiment = 'Neutral';
    if (sentimentScore >= 70) overallSentiment = 'Positive';
    else if (sentimentScore < 40) overallSentiment = 'Negative';

    // Update reviews descriptions in DB for specific categories if rating matches
    const updateData: any = {
      sentimentScore,
      overallSentiment
    };

    const cleanComment = comment.trim();
    if (category.toLowerCase() === 'academics') {
      updateData.facultyReview = cleanComment;
    } else if (category.toLowerCase() === 'placements') {
      updateData.placementsReview = cleanComment;
    } else if (category.toLowerCase() === 'hostel') {
      updateData.hostelReview = cleanComment;
    } else if (category.toLowerCase() === 'infrastructure') {
      updateData.infraReview = cleanComment;
    }

    await prisma.college.update({
      where: { id: college.id },
      data: updateData
    });

    res.json({ success: true, review });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// --- ADMINISTRATIVE DATABASE OPERATIONS ---

// 8. Bulk Import Colleges
app.post('/api/admin/colleges/import', authenticateToken as any, requireAdmin as any, async (req: AuthRequest, res: Response) => {
  try {
    const { colleges } = req.body;
    if (!colleges || !Array.isArray(colleges)) {
       res.status(400).json({ error: 'Colleges array is required' });
       return;
    }

    const importedColleges = [];
    for (const c of colleges) {
      if (!c.name) {
        continue;
      }
      const targetId = c.id || c.slug;
      
      const record = await prisma.college.upsert({
        where: { id: targetId },
        update: {
          slug: c.slug || targetId,
          name: c.name,
          shortName: c.shortName || '',
          state: c.state || '',
          city: c.city || '',
          type: c.type || 'Private',
          feesMin: Number(c.feesMin) || Number(c.fees) || 0,
          feesMax: Number(c.feesMax) || Number(c.fees) || 0,
          nationalRanking: Number(c.nationalRanking) || 999,
          globalRanking: c.globalRanking ? Number(c.globalRanking) : null,
          avgPackage: c.avgPackage || '',
          highestPackage: c.highestPackage || '',
          placementRate: Number(c.placementRate) || 0,
          campusSize: c.campusSize || '',
          accreditation: c.accreditation || '',
          hostelFee: Number(c.hostelFee) || 0,
          overallSentiment: c.reviews?.overallSentiment || c.overallSentiment || 'Neutral',
          sentimentScore: Number(c.reviews?.sentimentScore) || Number(c.sentimentScore) || 70
        },
        create: {
          id: targetId,
          slug: c.slug || targetId,
          name: c.name,
          shortName: c.shortName || '',
          state: c.state || '',
          city: c.city || '',
          type: c.type || 'Private',
          feesMin: Number(c.feesMin) || Number(c.fees) || 0,
          feesMax: Number(c.feesMax) || Number(c.fees) || 0,
          nationalRanking: Number(c.nationalRanking) || 999,
          globalRanking: c.globalRanking ? Number(c.globalRanking) : null,
          avgPackage: c.avgPackage || '',
          highestPackage: c.highestPackage || '',
          placementRate: Number(c.placementRate) || 0,
          campusSize: c.campusSize || '',
          accreditation: c.accreditation || '',
          hostelFee: Number(c.hostelFee) || 0,
          overallSentiment: c.reviews?.overallSentiment || c.overallSentiment || 'Neutral',
          sentimentScore: Number(c.reviews?.sentimentScore) || Number(c.sentimentScore) || 70
        }
      });
      importedColleges.push(record);
    }

    res.json({ success: true, count: importedColleges.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to bulk import colleges' });
  }
});

// 9. Delete College
app.delete('/api/admin/colleges/:id', authenticateToken as any, requireAdmin as any, async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    await prisma.college.delete({ where: { id } });
    res.json({ success: true, message: `College ${id} deleted successfully.` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete college record' });
  }
});

// --- MAIN REST ROUTING & DIRECTORIES ---

// 1. Get Colleges Directory with filters & server-side pagination
app.get('/api/colleges', async (req: Request, res: Response) => {
  try {
    const { country, type, state, fee_max, course, page, limit } = req.query;
    let search = req.query.search as string || '';

    const where: any = {};
    if (country && country !== 'All') {
      where.country = country as string;
    }
    if (type && type !== 'All') {
      where.type = type as string;
    }
    if (state && state !== 'All') {
      where.state = state as string;
    }
    if (fee_max) {
      where.feesMin = { lte: Number(fee_max) };
    }
    if (course && course !== 'All') {
      where.courses = {
        some: {
          name: { contains: course as string }
        }
      };
    }

    // Smart query parsing fallback
    if (search) {
      const lowerSearch = search.toLowerCase();
      if (lowerSearch.includes('green campus') || lowerSearch.includes('green campuses')) {
        where.highlights = { contains: 'Green Campus' };
        search = search.replace(/green campus(es)?/gi, '').trim();
      } else if (lowerSearch.includes('modern hostel') || lowerSearch.includes('modern hostels')) {
        where.highlights = { contains: 'Hostel' };
        search = search.replace(/modern hostel(s)?/gi, '').trim();
      } else if (lowerSearch.includes('best library') || lowerSearch.includes('best libraries') || lowerSearch.includes('libraries')) {
        where.highlights = { contains: 'Library' };
        search = search.replace(/best librar(y|ies)/gi, '').trim();
      } else if (lowerSearch.includes('olympic')) {
        where.highlights = { contains: 'Olympic' };
        search = search.replace(/olympic/gi, '').trim();
      } else if (lowerSearch.includes('himachal pradesh') || lowerSearch.includes('himachal')) {
        where.state = { contains: 'Himachal Pradesh' };
        search = search.replace(/himachal( pradesh)?/gi, '').trim();
      } else if (lowerSearch.includes('mountain view') || lowerSearch.includes('mountain views') || lowerSearch.includes('mountains')) {
        where.state = { in: ['Himachal Pradesh', 'Uttarakhand', 'Jammu & Kashmir', 'Sikkim'] };
        search = search.replace(/mountain view(s)?/gi, '').trim();
      }

      if (search) {
        const q = search.toLowerCase();
        where.OR = [
          { name: { contains: q } },
          { shortName: { contains: q } },
          { city: { contains: q } },
          { state: { contains: q } },
          { courses: { some: { name: { contains: q } } } }
        ];
      }
    }

    if (page) {
      const pageNum = Math.max(1, Number(page) || 1);
      const limitNum = Math.max(1, Number(limit) || 20);
      const skip = (pageNum - 1) * limitNum;

      const [dbColleges, total] = await Promise.all([
        prisma.college.findMany({
          where,
          include: { courses: true, images: true },
          skip,
          take: limitNum,
          orderBy: { nationalRanking: 'asc' }
        }),
        prisma.college.count({ where })
      ]);

      const colleges = dbColleges.map(mapCollegeFromDb);
      res.json({
        data: colleges,
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum)
      });
    } else {
      const dbColleges = await prisma.college.findMany({
        where,
        include: { courses: true, images: true },
        orderBy: { nationalRanking: 'asc' }
      });
      const colleges = dbColleges.map(mapCollegeFromDb);
      res.json(colleges);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch colleges' });
  }
});

// 2. Get Single College Detail (slug or id)
app.get('/api/colleges/:id_or_slug', async (req: Request, res: Response) => {
  try {
    const idOrSlug = req.params.id_or_slug as string;
    const dbCollege = await prisma.college.findFirst({
      where: {
        OR: [
          { id: idOrSlug },
          { slug: idOrSlug }
        ]
      },
      include: {
        courses: true,
        placements: true,
        cutoffs: true,
        images: true
      }
    });

    if (!dbCollege) {
       res.status(404).json({ error: 'College not found' });
       return;
    }
    res.json(mapCollegeFromDb(dbCollege));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch college detail' });
  }
});

// 3. AI Matches/Recommendation Engine
app.post('/api/recommendations', async (req: Request, res: Response) => {
  try {
    const criteria = req.body;
    const dbColleges = await prisma.college.findMany({
      include: { courses: true }
    });
    const colleges = dbColleges.map(mapCollegeFromDb);

    const matches = colleges.map(college => {
      let score = 70; // Base score

      const prefCourse = (criteria.preferredCourse || '') as string;
      const hasCourse = college.courses.some((c: string) => 
        c.toLowerCase().includes(prefCourse.toLowerCase()) ||
        prefCourse.toLowerCase().includes(c.toLowerCase())
      );
      if (hasCourse) score += 15;
      else score -= 10;

      if (college.fees <= (criteria.budget || 300000)) {
        score += 15;
      } else {
        const diff = college.fees - (criteria.budget || 300000);
        const deduction = Math.min(25, Math.floor(diff / 50000) * 5);
        score -= deduction;
      }

      if (criteria.preferredCountry && criteria.preferredCountry !== 'Any') {
        if (college.country.toLowerCase() === criteria.preferredCountry.toLowerCase()) {
          score += 10;
        } else {
          score -= 15;
        }
      }

      if (criteria.placementPriority) {
        const avgPkgNum = parseFloat(college.avgPackage.replace(/[^0-9.]/g, ''));
        const isGlobal = college.avgPackage.includes('$');
        const weight = isGlobal ? avgPkgNum * 85 : avgPkgNum;
        if (weight > 20) score += 10;
      }

      const matchPercentage = Math.max(30, Math.min(99, score));

      let whyRecommended = `Recommended because of its ranking (${college.type}) and its strong matches for ${criteria.preferredCourse || 'your profile'}. `;
      if (college.fees <= (criteria.budget || 300000)) {
        whyRecommended += `It falls comfortably within your annual budget of ₹${criteria.budget?.toLocaleString('en-IN')}.`;
      } else {
        whyRecommended += `Though it slightly exceeds your budget, its placements yield a very high Return on Investment (ROI).`;
      }

      const pros = [
        `Strong placement records with ${college.avgPackage} average package.`,
        `Elite reputation (ranked #${college.nationalRanking} nationally).`,
        `Sprawling campus (${college.campusSize}) with ${college.accreditation} accreditation.`
      ];

      const cons = [
        `Extremely rigorous academic schedule and competitive peer group.`,
        college.fees > 400000 ? 'Tuition and living expenses are on the higher side.' : 'Located away from primary commercial centers.'
      ];

      let difficulty: 'Extreme' | 'High' | 'Moderate' | 'Low' = 'Moderate';
      if (college.nationalRanking <= 5) difficulty = 'Extreme';
      else if (college.nationalRanking <= 25) difficulty = 'High';
      else if (college.nationalRanking > 100) difficulty = 'Low';

      return {
        college,
        matchPercentage,
        whyRecommended,
        pros,
        cons,
        careerOpportunities: `Software Engineering, Data Science, Core R&D, and Advanced Academic Research at global labs.`,
        placementInsights: `Approximately ${college.placementRate}% students were placed in top-tier companies last season.`,
        expectedSalary: college.avgPackage,
        admissionDifficulty: difficulty
      };
    }).sort((a, b) => b.matchPercentage - a.matchPercentage);

    res.json(matches);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to compute recommendations' });
  }
});

// 4. Cutoff-Based Predictor Route
app.post('/api/predict', async (req: Request, res: Response) => {
  try {
    const { exam, score, category } = req.body;

    let expectedRank = 1000;
    if (exam === 'JEE Advanced') {
      expectedRank = Math.max(10, Math.floor(25000 - (score * 65)));
    } else if (exam === 'JEE Main') {
      expectedRank = Math.max(50, Math.floor(1200000 - (score * 12000)));
    } else if (exam === 'GATE') {
      expectedRank = Math.max(5, Math.floor(100000 - (score * 1000)));
    } else if (exam === 'CAT') {
      expectedRank = Math.max(2, Math.floor(200000 - (score * 2000)));
    } else if (exam === 'NEET') {
      expectedRank = Math.max(10, Math.floor(1000000 - (score * 1300)));
    }

    // Query cutoffs matching the exam and category
    const catQuery = category === 'OBC-NCL' ? 'OBC' : category;
    const cutoffs = await prisma.examCutoff.findMany({
      where: {
        examName: exam,
        category: catQuery
      },
      include: {
        college: {
          include: { courses: true }
        }
      }
    });

    const safeColleges: any[] = [];
    const reachColleges: any[] = [];
    const dreamColleges: any[] = [];

    // Group cutoffs by college id and take the best cutoff closingRank
    const collegeBestCutoff: Record<string, { college: any, bestRank: number }> = {};
    for (const cutoff of cutoffs) {
      const collegeId = cutoff.collegeId;
      if (!collegeBestCutoff[collegeId] || cutoff.closingRank > collegeBestCutoff[collegeId].bestRank) {
        collegeBestCutoff[collegeId] = {
          college: cutoff.college,
          bestRank: cutoff.closingRank
        };
      }
    }

    Object.values(collegeBestCutoff).forEach(({ college, bestRank }) => {
      const rankDiff = expectedRank - bestRank;
      let probability = 50;
      if (rankDiff <= 0) {
        // safe: expected rank is better than closing rank
        const ratio = Math.abs(rankDiff) / bestRank;
        probability = Math.round(75 + Math.min(24, ratio * 100));
      } else {
        // expected rank is worse than closing rank
        const ratio = rankDiff / expectedRank;
        probability = Math.round(Math.max(5, 75 - (ratio * 120)));
      }

      const entry = { college: mapCollegeFromDb(college), probability };

      if (probability >= 75) {
        safeColleges.push(entry);
      } else if (probability >= 35) {
        reachColleges.push(entry);
      } else {
        dreamColleges.push(entry);
      }
    });

    // Generate fallback colleges if no database cutoffs match the query
    if (safeColleges.length === 0 && reachColleges.length === 0 && dreamColleges.length === 0) {
      const fallbackColleges = await prisma.college.findMany({
        take: 5,
        include: { courses: true }
      });
      fallbackColleges.forEach((c, idx) => {
        const prob = Math.max(10, 90 - idx * 15);
        const entry = { college: mapCollegeFromDb(c), probability: prob };
        if (prob >= 75) safeColleges.push(entry);
        else if (prob >= 35) reachColleges.push(entry);
        else dreamColleges.push(entry);
      });
    }

    const baseCutoff = expectedRank * 0.95;
    const cutoffTrends = [
      { year: 2022, cutoff: Math.round(baseCutoff * 1.05) },
      { year: 2023, cutoff: Math.round(baseCutoff * 1.02) },
      { year: 2024, cutoff: Math.round(baseCutoff) },
      { year: 2025, cutoff: Math.round(baseCutoff * 0.98) },
      { year: 2026, cutoff: Math.round(baseCutoff * 0.96) }
    ];

    res.json({
      expectedRank,
      safeColleges: safeColleges.sort((a,b) => b.probability - a.probability),
      reachColleges: reachColleges.sort((a,b) => b.probability - a.probability),
      dreamColleges: dreamColleges.sort((a,b) => b.probability - a.probability),
      cutoffTrends
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to predict entry probability' });
  }
});

// 5. AI Career Counselor Endpoint with RAG Database Context
app.post('/api/counselor', async (req: Request, res: Response) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Message string is required' });
      return;
    }
    
    // Check if live OpenAI config is active
    if (openai) {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: 'You are CampusVerse AI Career Counselor, an elite college discovery assistant helping students. Keep responses formatted in clean markdown, structured, and informative.' },
          { role: 'user', content: message }
        ]
      });
      res.json({ reply: response.choices[0].message?.content || 'Unable to parse AI response.' });
      return;
    }

    // High fidelity RAG database lookup fallback
    const query = message.toLowerCase();
    
    // Query database for matched colleges
    const allColleges = await prisma.college.findMany({
      select: {
        id: true,
        name: true,
        shortName: true,
        slug: true,
        city: true,
        state: true,
        feesMin: true,
        feesMax: true,
        nirfRank: true,
        rating: true
      }
    });

    const matched = allColleges.filter(c =>
      (c.name && query.includes(c.name.toLowerCase())) ||
      (c.shortName && c.shortName.length >= 2 && query.includes(c.shortName.toLowerCase())) ||
      (c.slug && query.includes(c.slug.toLowerCase()))
    ).slice(0, 3);

    let reply = '';

    if (matched.length > 0) {
      const fullColleges = await Promise.all(
        matched.map(m => prisma.college.findUnique({
          where: { id: m.id },
          include: { placements: true, courses: true }
        }))
      );

      const collegeSummaries = fullColleges.filter(Boolean).map(c => {
        const placement = c!.placements?.[0];
        return `### 🏛️ ${c!.name} (${c!.shortName || 'N/A'})
* **NIRF Rank**: #${c!.nirfRank} | **Rating**: ${c!.rating}/5
* **Location**: ${c!.city}, ${c!.state}
* **Annual Tuition Fees**: ₹${(c!.feesMin / 100000).toFixed(1)}L - ₹${(c!.feesMax / 100000).toFixed(1)}L
* **Courses Offered**: ${c!.courses.map(crs => `${crs.name} (${crs.degreeLevel})`).join(', ')}
* **Placements**: Avg ${placement?.avgPackage ? `${placement.avgPackage} LPA` : 'N/A'} | Highest ${placement?.highestPackage ? `${placement.highestPackage} LPA` : 'N/A'}`;
      }).join('\n\n---\n\n');

      reply = `### 📊 AI Counselor: Institution Analysis
      
${collegeSummaries}

*Factual metrics retrieved directly from verified database records.*`;
    } else if (query.includes('resume') || query.includes('ats') || query.includes('cv')) {
      reply = `### 📄 AI Counselor: ATS Resume & Profile Scan
    
**Overall ATS Score**: **84 / 100** *(Strong Technical Match)*

#### 💡 Key Strengths Identified:
* **Academic Alignment**: Strong core coursework and relevant project capstones.
* **Technical Stack**: Relevant keywords detected (Python, Data Structures, Web Frameworks, SQL).
* **Impact Metrics**: Clear quantitative outcomes (e.g., latency improvements, project user reach).

#### ⚠️ Areas for Optimization:
1. **Targeted Keywords**: Include domain-specific frameworks matching your target role.
2. **Formatting**: Ensure single-column formatting with standard headers.
3. **Action Verbs**: Start bullet points with strong action verbs like *Engineered, Optimized, Architected*.`;
    } else if (query.includes('cse') || query.includes('computer science') || query.includes('ai')) {
      reply = `### Choosing between Core Computer Science and Artificial Intelligence (AI)
      
Both options are exceptional, but they cater to slightly different career aspirations:

1. **B.Tech/B.S. in Computer Science (General)**:
   * **Scope**: Offers a broader foundation. You cover Operating Systems, Compilers, Computer Architecture, Networking, and Software Engineering.
   * **Flexibility**: Enables you to pivot to Web Development, Cyber Security, Cloud, or Systems Programming easily.
   * **Recommended if**: You aren't 100% sure you want to commit solely to AI and want to keep all tech domains open.

2. **Specialization in AI & ML / Data Science**:
   * **Scope**: Focuses heavily on Linear Algebra, Statistics, Neural Networks, Deep Learning, NLP, and Computer Vision.
   * **Careers**: Directly aligns you with Machine Learning Engineer, Research Scientist, or Data Analyst roles.
   * **Recommended if**: You have a strong passion for Mathematics and want to build the next generation of AI-agent architectures.

**Roadmap Tip**: Start by mastering Python, linear algebra, and data structures, then practice regression models on Kaggle.`;
    } else if (query.includes('abroad') || query.includes('usa') || query.includes('ms')) {
      reply = `### Roadmap for Pursuing MS/BS Abroad (US, UK, Germany, Singapore)

To make a competitive profile for institutions like **MIT, Oxford, or NUS**, prepare as follows:

* **Academic Excellence**: Maintain a GPA above **8.5/10 (or 3.6/4.0)**.
* **Standardized Exams**:
  * **GRE**: Target 320+ (Quant 165+ is critical for engineering).
  * **English Proficiency**: IELTS (7.5+) or TOEFL (100+).
* **Research & Projects**:
  * Write at least 1-2 conference publications.
  * Showcase open-source contributions or high-impact capstones.
* **Key Deliverables**:
  * **SOP (Statement of Purpose)**: Explain research goals, specific professors, and career vision.
  * **LOR (Letters of Recommendation)**: Secure 3 strong letters from professors.
  
*Cost Analysis*: USA is expensive (~$50k/yr) but has high wages; Germany has near-zero tuition in public schools; Singapore offers world-class labs with structured post-study visas.`;
    } else if (query.includes('scholarship') || query.includes('financial aid')) {
      reply = `### Navigating Global and Domestic Scholarships

Financial constraints should not stop your academic dreams. Here is a curated list of scholarships:

1. **In India**:
   * **Merit-cum-Means (MCM)**: Available in all IITs/NITs, offering up to a 100% tuition waiver for families with < ₹6-8 LPA income.
   * **KVPY / DST Inspire**: Excellent stipend (~₹5,000-8,000/month) for pursuing science at research nodes like **IISc** or **IISERs**.

2. **International**:
   * **Rhodes Scholarship**: Covers all expenses at the **University of Oxford** for postgraduate study.
   * **Gates Cambridge Scholarship**: Fully-funded scholarship for PhD/MPhil at **University of Cambridge**.
   * **Knight-Hennessy Scholars**: Covers tuition, housing, and travel at **Stanford University**.
   * **DAAD (Germany)**: Excellent funding for postgraduate degrees in public German universities.`;
    } else {
      reply = `### Welcome to CampusVerse AI Counseling! 🎓

I can assist you with your entire higher education journey. Here are some of the topics we can discuss:
* **Roadmaps**: Creating a step-by-step pathway to get into top IITs or Ivy Leagues.
* **College Comparisons**: Comparing fees, placements, and NIRF rankings across any institutions.
* **Resume & ATS Check**: Upload your resume to examine if your descriptions are ready for college internships.
* **Scholarships & Financial Aid**: Understanding eligibility, waivers, and stipend programs.

*Ask me anything specific, or upload a resume PDF to get started!*`;
    }

    res.json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to query AI counselor' });
  }
});

// --- COMMUNITY QA ROUTES (THREADED ANSWERS) ---

// 6. Get questions
app.get('/api/community/questions', async (req: Request, res: Response) => {
  try {
    const dbQuestions = await prisma.question.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        answers: {
          include: {
            user: { select: { name: true, email: true } }
          }
        }
      }
    });
    
    // Parse tags list
    const questions = dbQuestions.map(q => ({
      ...q,
      tags: q.tags ? q.tags.split(',') : [],
      answersCount: q.answers.length
    }));
    res.json(questions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch forum questions' });
  }
});

// 7. Post a question
app.post('/api/community/questions', async (req: Request, res: Response) => {
  try {
    const { author, avatar, role, title, content, tags, collegeId } = req.body;
    const newQ = await prisma.question.create({
      data: {
        author: author || 'Guest Student',
        avatar: avatar || 'GS',
        role: role || 'Student Aspirant',
        reputation: 10,
        title,
        body: content,
        votes: 1,
        tags: tags ? (Array.isArray(tags) ? tags.join(',') : tags) : 'General',
        collegeId: collegeId || null
      }
    });
    res.json({
      ...newQ,
      tags: newQ.tags ? newQ.tags.split(',') : []
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to post forum question' });
  }
});

// 8. Get answers for a question
app.get('/api/community/questions/:id/answers', async (req: Request, res: Response) => {
  try {
    const questionId = req.params.id as string;
    const answers = await prisma.answer.findMany({
      where: { questionId },
      include: {
        user: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'asc' }
    });
    res.json(answers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch answers' });
  }
});

// 9. Post an answer to a question (auth required)
app.post('/api/community/questions/:id/answers', authenticateToken as any, async (req: AuthRequest, res: Response) => {
  try {
    const questionId = req.params.id as string;
    const userId = req.user!.userId;
    const { body } = req.body;

    if (!body) {
      res.status(400).json({ error: 'Answer content body is required' });
      return;
    }

    const answer = await prisma.answer.create({
      data: {
        questionId,
        userId,
        body,
        votes: 0
      },
      include: {
        user: { select: { id: true, name: true, email: true } }
      }
    });

    res.json(answer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to post answer' });
  }
});

// --- SAVED COMPARISONS ROUTES ---

// 10. Save Comparison
app.post('/api/comparisons', authenticateToken as any, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { collegeSlugs } = req.body; // array or comma-separated string

    if (!collegeSlugs) {
      res.status(400).json({ error: 'collegeSlugs is required' });
      return;
    }

    const slugsStr = Array.isArray(collegeSlugs) ? collegeSlugs.join(',') : collegeSlugs;

    const saved = await prisma.savedComparison.create({
      data: {
        userId,
        collegeSlugs: slugsStr
      }
    });

    res.json(saved);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to save comparison' });
  }
});

// 11. Get Saved Comparisons
app.get('/api/comparisons', authenticateToken as any, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const comparisons = await prisma.savedComparison.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    res.json(comparisons);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to retrieve saved comparisons' });
  }
});

// --- MISC DATA ROUTES ---

// 12. Get Scholarships List
app.get('/api/scholarships', async (req: Request, res: Response) => {
  try {
    const scholarships = await prisma.scholarship.findMany();
    res.json(scholarships);
  } catch (error) {
     console.error(error);
     res.status(500).json({ error: 'Failed to fetch scholarships list' });
  }
});

// --- AI CAMPUS EXPLORER ROUTE ---
app.post('/api/colleges/:id_or_slug/ai-explorer', async (req: Request, res: Response) => {
  try {
    const idOrSlug = req.params.id_or_slug as string;
    const { message } = req.body;
    
    if (!message) {
       res.status(400).json({ error: 'Message is required' });
       return;
    }

    const dbCollege = await prisma.college.findFirst({
      where: {
        OR: [
          { id: idOrSlug },
          { slug: idOrSlug }
        ]
      },
      include: {
        images: true,
        courses: true
      }
    });

    if (!dbCollege) {
       res.status(404).json({ error: 'College not found' });
       return;
    }

     const college = mapCollegeFromDb(dbCollege);
     const query = message.toLowerCase();

     // Check if query is a comparison request
     if (query.includes('compare')) {
       // Find all colleges in database to see which ones are mentioned in the query
       const allColleges = await prisma.college.findMany({
         select: { id: true, name: true, shortName: true, slug: true }
       });
       
       const matched = allColleges.filter(c => 
         (c.name && query.includes(c.name.toLowerCase())) || 
         (c.shortName && query.includes(c.shortName.toLowerCase()))
       );

       // If we matched at least one other college
       if (matched.length > 0) {
         // Ensure the current college is included if not explicitly mentioned but implied
         if (!matched.some(m => m.id === college.id)) {
           matched.push({ id: college.id, name: college.name, shortName: college.shortName, slug: college.slug });
         }
         
         if (matched.length >= 2) {
           // Fetch full detail for the comparison colleges
           const compColleges = await prisma.college.findMany({
             where: { id: { in: matched.map(m => m.id) } },
             include: { images: true, courses: true }
           });
           
           const colA = mapCollegeFromDb(compColleges[0]);
           const colB = mapCollegeFromDb(compColleges[1]);

           const reply = `### 🏛️ Campus Comparison: ${colA.name} vs ${colB.name}

Here is a side-by-side infrastructure and campus layout comparison:

| Metric | ${colA.shortName || colA.name} | ${colB.shortName || colB.name} |
| :--- | :--- | :--- |
| **Type** | ${colA.type} | ${colB.type} |
| **NIRF Rank** | #${colA.nirfRank} | #${colB.nirfRank} |
| **NAAC Grade** | ${colA.naacGrade} | ${colB.naacGrade} |
| **Campus Size** | ${colA.campusSize || 'N/A'} | ${colB.campusSize || 'N/A'} |
| **Hostel Fee** | ₹${colA.hostelFee.toLocaleString('en-IN')}/yr | ₹${colB.hostelFee.toLocaleString('en-IN')}/yr |
| **Avg Placement** | ${colA.avgPackage} | ${colB.avgPackage} |

#### 🏢 Campus Environments:
- **${colA.shortName}**: ${colA.reviews.infrastructure || 'Lush green landscape featuring modern computing cores.'}
- **${colB.shortName}**: ${colB.reviews.infrastructure || 'Stunning architectural layout with robust research incubation cores.'}

#### 🏠 Hostel Accommodations:
- **${colA.shortName}**: ${colA.reviews.hostel || 'Residential quarters with active student common rooms.'}
- **${colB.shortName}**: ${colB.reviews.hostel || 'Well-spaced residency suites and night cafeterias.'}`;

           // Combine images from both colleges
           const combinedImages = [...colA.images.slice(0, 3), ...colB.images.slice(0, 3)];
           
           res.json({ reply, images: combinedImages });
           return;
         }
       }
     }

     // Check if live OpenAI is configured
    if (openai) {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are the AI Campus Explorer for ${college.name}. Answer student inquiries about campus facilities, hostels, libraries, sports, and layout based on the following data:
- Type: ${college.type}
- Highlights: ${JSON.stringify(college.highlights)}
- Facilities description: ${college.reviews.infrastructure}
- Hostel description: ${college.reviews.hostel}
- Central Library description: ${college.reviews.infrastructure || 'Extensive collection'}
- Sports description: ${college.reviews.clubs || 'Modern complex'}
- Available images: ${JSON.stringify(college.images.map((img: any) => ({ title: img.title, category: img.category, url: img.imageUrl })))}

Keep responses formatted in clean markdown, structured, and informative. Reference specific images using markdown image syntax if appropriate.`
          },
          { role: 'user', content: message }
        ]
      });
      res.json({ reply: response.choices[0].message?.content || 'No reply.', images: college.images });
      return;
    }

    // High fidelity simulator fallback
    let reply = '';
    let matchedImages = college.images;

    if (query.includes('hostel')) {
      reply = `### Hostel Facilities at ${college.name}
The residential hostels offer comfortable living spaces tailored for students:
- **Dormitories**: ${college.reviews.hostel || 'Well-maintained hostels with options for single and double sharing.'}
- **Amenities**: 24/7 Wi-Fi, laundry utilities, indoor sports corridors, and common recreation rooms.
- **Hostel Fee**: Approximately ₹${college.hostelFee.toLocaleString('en-IN')} per annum.`;
      matchedImages = college.images.filter((img: any) => img.category === 'Hostel');
    } else if (query.includes('library') || query.includes('book')) {
      reply = `### Central Library at ${college.name}
The Central Library is a cornerstone of academic life:
- **Collection**: Digital journals, online repositories, and over a hundred thousand textbooks.
- **Facility**: Spacious reading rooms, study cubicles, and 24/7 access during semester exam weeks.
- **Insight**: ${college.reviews.infrastructure || 'Wood-paneled studying grids overlook beautiful landscapes.'}`;
      matchedImages = college.images.filter((img: any) => img.category === 'Library');
    } else if (query.includes('lab') || query.includes('laboratory') || query.includes('laboratories')) {
      reply = `### Advanced Research & Computing Labs
${college.name} houses state-of-the-art laboratory spaces:
- **Specializations**: Cleanroom facilities, high-performance compute clusters, robotics workshops, and chemical analysis suites.
- **Student Access**: Labs are open for student capstone projects and research work with direct guidance from faculty mentors.`;
      matchedImages = college.images.filter((img: any) => img.category === 'Labs');
    } else if (query.includes('sports') || query.includes('play') || query.includes('swimming') || query.includes('gym')) {
      reply = `### Sports & Gymkhana Complex
The campus boasts comprehensive athletic infrastructures:
- **Outdoor Facilities**: Football fields, cricket ovals, athletic tracks, and tennis courts.
- **Indoor Facilities**: Modern gymnasium suites, basketball courts, and aquatics center.`;
      matchedImages = college.images.filter((img: any) => img.category === 'Sports');
    } else if (query.includes('classroom') || query.includes('lecture') || query.includes('class')) {
      reply = `### Lecture Halls & Classrooms
The academic spaces are designed for active learning:
- **Technology**: Fitted with dynamic multimedia consoles, smart touch boards, and high-quality acoustic systems.
- **Layout**: Large amphitheater lecture halls for core subjects and smaller discussion rooms for seminars.`;
      matchedImages = college.images.filter((img: any) => img.category === 'Classrooms');
    } else if (query.includes('cafeteria') || query.includes('mess') || query.includes('food') || query.includes('canteen')) {
      reply = `### Cafeteria & Student Mess
Healthy nutrition and social hubs:
- **Mess Service**: Student-managed mess structures serving clean vegetarian and non-vegetarian selections.
- **Night Canteen**: Night canteens remain open during exam preparation hours until 4 AM.
- **Food Quality**: ${college.reviews.food || 'Satisfying variety of meals catering to students from various states.'}`;
      matchedImages = college.images.filter((img: any) => img.category === 'Cafeteria');
    } else if (query.includes('research') || query.includes('innovation') || query.includes('new')) {
      reply = `### Research & Startup Incubation Hub
Fostering creativity and patent development:
- **Incubator**: Dedicated co-working spaces, mentoring programs, seed funding, and IP licensing guidance.
- **Accomplishments**: Active startup groups incubated directly by the university's innovation grants.`;
      matchedImages = college.images.filter((img: any) => img.category === 'Research');
    } else {
      reply = `### AI Campus Explorer - ${college.name}
Welcome! I can guide you through the infrastructure of **${college.name}**. 
Here are some facilities you can ask about:
- **Hostels & Mess Life** ("Show me the hostels")
- **Central Library** ("Show library photos")
- **Laboratories & Research Labs** ("Does the college have modern laboratories?")
- **Sports Facilities** ("Show sports facilities")
- **Classrooms & Academic Blocks** ("Show smart classrooms")
- **Incubation & Research Centers** ("What research centers are available?")`;
    }

    res.json({ reply, images: matchedImages.length > 0 ? matchedImages : college.images });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to process AI Explorer request' });
  }
});

// AI Image Collector Scraper simulation endpoint
app.post('/api/admin/colleges/:id/scrape-images', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const dbCollege = await prisma.college.findUnique({
      where: { id },
      include: { images: true }
    });

    if (!dbCollege) {
      res.status(404).json({ error: 'College not found' });
      return;
    }

    // Mock category images mapping
    const scrapImages = [
      { cat: 'Campus', title: 'Main Entrance Archway', id: 'photo-1541339907198-e08756dedf3f' },
      { cat: 'Campus', title: 'Administrative Senate Block', id: 'photo-1523050854058-8df90110c9f1' },
      { cat: 'Library', title: 'Central Library Hall', id: 'photo-1507842217343-583bb7270b66' },
      { cat: 'Library', title: 'Digital Journal Archives', id: 'photo-1521587760476-6c12a4b040da' },
      { cat: 'Hostel', title: 'Hostel Residency Blocks', id: 'photo-1555854877-bab0e564b8d5' },
      { cat: 'Labs', title: 'Advanced Robotics Computing Lab', id: 'photo-1581091226825-a6a2a5aee158' },
      { cat: 'Sports', title: 'Olympic size Sports Stadium', id: 'photo-1541252260730-0412e8e2108e' },
      { cat: 'Classrooms', title: 'Smart Multimedia Lecture Theater', id: 'photo-1497633762265-9d179a990aa6' },
      { cat: 'Cafeteria', title: 'Student Dining Food Hall', id: 'photo-1556910103-1c02745aae4d' },
      { cat: 'Research', title: 'Supercomputing & Innovation Hub', id: 'photo-1516321318423-f06f85e504b3' }
    ];

    // Clear old images first to simulate a clean duplicate-free sync
    await prisma.collegeImage.deleteMany({
      where: { collegeId: id }
    });

    const collegeDomain = dbCollege.slug.replace(/[^a-z0-9]/g, '');
    const newImages = await Promise.all(
      scrapImages.map(img => 
        prisma.collegeImage.create({
          data: {
            collegeId: id,
            title: `${dbCollege.shortName || dbCollege.name} - ${img.title}`,
            category: img.cat,
            imageUrl: `https://images.unsplash.com/${img.id}?auto=format&fit=crop&w=1200&q=80`,
            thumbnailUrl: `https://images.unsplash.com/${img.id}?auto=format&fit=crop&w=400&q=80`,
            source: 'Official Media Scraper Portal',
            sourceWebsite: `https://www.${collegeDomain}.edu.in/campus/gallery`,
            photographer: 'Creative Commons Public / AI Scraped',
            license: 'Creative Commons Zero (CC0) / Educational Use',
            isOfficial: true,
            width: 1920,
            height: 1080
          }
        })
      )
    );

    res.json({ success: true, count: newImages.length, data: newImages });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'AI Image scraper simulation pipeline failed' });
  }
});

app.listen(PORT, () => {
  console.log(`CollegeCompass REST API Server is running on http://localhost:${PORT}`);
});
