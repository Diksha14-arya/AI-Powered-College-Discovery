"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import { ThreeDGlobe } from '../../components/ThreeDGlobe';
import { College } from '../../components/types';

export default function GlobePage() {
  const router = useRouter();

  const handleSelectCollege = (college: College) => {
    router.push(`/college/${college.slug || college.id}`);
  };

  return (
    <ThreeDGlobe 
      onSelectCollege={handleSelectCollege} 
      selectedCollege={null} 
    />
  );
}
