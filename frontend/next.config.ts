import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async rewrites() {
    return [
      // Authentication
      {
        source: '/api/auth/me',
        destination: 'http://localhost:5000/api/auth/me',
      },
      {
        source: '/api/auth/login',
        destination: 'http://localhost:5000/api/auth/login',
      },
      // Saved / Wishlist
      {
        source: '/api/users/saved',
        destination: 'http://localhost:5000/api/users/saved',
      },
      {
        source: '/api/colleges/:id/save',
        destination: 'http://localhost:5000/api/colleges/:id/save',
      },
      {
        source: '/api/colleges/:id/reviews',
        destination: 'http://localhost:5000/api/colleges/:id/reviews',
      },
      // Community Forum
      {
        source: '/api/community/questions',
        destination: 'http://localhost:5000/api/community/questions',
      },
      {
        source: '/api/community/questions/:id/answers',
        destination: 'http://localhost:5000/api/community/questions/:id/answers',
      },
      // AI Services
      {
        source: '/api/counselor',
        destination: 'http://localhost:5000/api/counselor',
      },
      {
        source: '/api/predict',
        destination: 'http://localhost:5000/api/predict',
      },
      {
        source: '/api/colleges/:id/ai-explorer',
        destination: 'http://localhost:5000/api/colleges/:id/ai-explorer',
      },
      // Admin / Comparisons / Scholarships
      {
        source: '/api/admin/colleges/import',
        destination: 'http://localhost:5000/api/admin/colleges/import',
      },
      {
        source: '/api/comparisons',
        destination: 'http://localhost:5000/api/comparisons',
      },
      {
        source: '/api/scholarships',
        destination: 'http://localhost:5000/api/scholarships',
      },
    ];
  },
};

export default nextConfig;
