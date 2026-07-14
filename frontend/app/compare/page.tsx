"use client";
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CollegeCompare } from '../../components/CollegeCompare';
import { College } from '../../components/types';

function ComparePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [initialColleges, setInitialColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const list = searchParams?.get('colleges');
    if (!list) {
      setInitialColleges([]);
      return;
    }
    const slugs = list.split(',').filter(Boolean);
    if (slugs.length === 0) {
      setInitialColleges([]);
      return;
    }

    setLoading(true);
    // Fetch all colleges in parallel
    Promise.all(
      slugs.map(slug =>
        fetch(`http://localhost:5000/api/colleges/${slug}`)
          .then(res => res.ok ? res.json() : null)
          .catch(() => null)
      )
    )
      .then(results => {
        setInitialColleges(results.filter(Boolean) as College[]);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [searchParams]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '100px' }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid rgba(59, 130, 246, 0.1)',
          borderTopColor: 'hsl(var(--primary-cyan))',
          borderRadius: '50%',
          animation: 'spin-slow 1s linear infinite'
        }} />
      </div>
    );
  }

  const handleSelectCollege = (college: College) => {
    router.push(`/college/${college.slug || college.id}`);
  };

  return (
    <CollegeCompare 
      initialColleges={initialColleges} 
      onSelectCollege={handleSelectCollege} 
    />
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', justifyContent: 'center', padding: '100px' }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid rgba(59, 130, 246, 0.1)',
          borderTopColor: 'hsl(var(--primary-cyan))',
          borderRadius: '50%',
          animation: 'spin-slow 1s linear infinite'
        }} />
      </div>
    }>
      <ComparePageContent />
    </Suspense>
  );
}
