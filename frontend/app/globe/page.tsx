"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import { College } from '../../components/types';
import dynamic from 'next/dynamic';

const ThreeDGlobe = dynamic(() => import('../../components/ThreeDGlobe').then(mod => mod.ThreeDGlobe), {
  ssr: false,
  loading: () => (
    <div style={{ height: '82vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0A0A0A', borderRadius: '16px' }}>
      <div style={{
        width: '60px',
        height: '60px',
        border: '4px solid rgba(6, 182, 212, 0.1)',
        borderTopColor: '#06b6d4',
        borderRadius: '50%',
        animation: 'spin-slow 1.5s linear infinite'
      }} />
    </div>
  )
});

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
