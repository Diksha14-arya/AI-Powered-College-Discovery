"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import { AIPredictor } from '../../components/AIPredictor';
import { College } from '../../components/types';

export default function PredictorPage() {
  const router = useRouter();

  const handleSelectCollege = (college: College) => {
    router.push(`/college/${college.slug || college.id}`);
  };

  const handleNavigateToTab = (tab: string) => {
    router.push(tab === 'home' ? '/' : `/${tab}`);
  };

  return (
    <AIPredictor 
      onSelectCollege={handleSelectCollege} 
      onNavigateToTab={handleNavigateToTab} 
    />
  );
}
