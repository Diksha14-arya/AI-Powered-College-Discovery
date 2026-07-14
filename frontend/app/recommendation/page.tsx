"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import { AIRecommendation } from '../../components/AIRecommendation';
import { College } from '../../components/types';

export default function RecommendationPage() {
  const router = useRouter();

  const handleSelectCollege = (college: College) => {
    router.push(`/college/${college.slug || college.id}`);
  };

  const handleNavigateToTab = (tab: string) => {
    router.push(tab === 'home' ? '/' : `/${tab}`);
  };

  return (
    <AIRecommendation 
      onSelectCollege={handleSelectCollege} 
      onNavigateToTab={handleNavigateToTab} 
    />
  );
}
