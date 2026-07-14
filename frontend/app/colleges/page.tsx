"use client";
import React, { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { CollegeDiscovery } from '../../components/CollegeDiscovery';
import { College } from '../../components/types';

export default function CollegesPage() {
  const router = useRouter();

  const handleSelectCollege = (college: College) => {
    router.push(`/college/${college.slug || college.id}`);
  };

  return (
    <Suspense fallback={<div className="glass-panel" style={{ padding: '60px', textAlign: 'center' }}>Loading directory...</div>}>
      <CollegeDiscovery 
        onSelectCollege={handleSelectCollege} 
        onNavigateToTab={(tab) => router.push(tab === 'home' ? '/' : `/${tab}`)} 
      />
    </Suspense>
  );
}
