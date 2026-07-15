export interface College {
  id: string;
  slug?: string;
  name: string;
  shortName: string;
  location: string;
  city: string;
  state: string;
  country: string;
  lat: number;
  lng: number;
  globalRanking?: number | null;
  nationalRanking: number;
  fees: number;
  feesStr: string;
  avgPackage: string;
  highestPackage: string;
  placementRate: number;
  courses: string[];
  type: string;
  campusSize: string;
  accreditation: string;
  hostelFee: number;
  scholarships: string[];
  reviews: {
    placements: string;
    faculty: string;
    hostel: string;
    campusLife: string;
    food: string;
    infrastructure: string;
    clubs: string;
    research: string;
    overallSentiment: string;
    sentimentScore: number;
  };
  highlights: string[];
  images: CollegeImage[];
  naacGrade: string;
  nirfRank: number;
  imageUrl?: string;
  rating?: number;
}

export interface CollegeImage {
  id: string;
  collegeId: string;
  title: string;
  category: string;
  imageUrl: string;
  thumbnailUrl: string;
  source?: string;
  sourceWebsite?: string;
  photographer?: string;
  license?: string;
  isOfficial: boolean;
  width: number;
  height: number;
  createdAt: string;
  updatedAt: string;
}

export interface RecommendationResult {
  college: College;
  matchPercentage: number;
  whyRecommended: string;
  pros: string[];
  cons: string[];
  careerOpportunities: string;
  placementInsights: string;
  expectedSalary: string;
  admissionDifficulty: 'Extreme' | 'High' | 'Moderate' | 'Low';
}

export interface PredictionResult {
  expectedRank: number;
  safeColleges: { college: College; probability: number }[];
  reachColleges: { college: College; probability: number }[];
  dreamColleges: { college: College; probability: number }[];
  cutoffTrends: { year: number; cutoff: number }[];
}

export interface Question {
  id: string;
  author: string;
  avatar: string;
  role: string;
  reputation: number;
  title: string;
  content: string;
  votes: number;
  answers: number;
  tags: string[];
  createdAt: string;
}

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  amount: string;
  criteria: string;
  deadline: string;
  category: string;
}
