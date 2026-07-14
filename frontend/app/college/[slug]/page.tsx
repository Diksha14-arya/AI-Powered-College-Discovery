"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CollegeDetail } from '../../../components/CollegeDetail';
import { College } from '../../../components/types';

export default function CollegeDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const router = useRouter();
  const [college, setCollege] = useState<College | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetch(`http://localhost:5000/api/colleges/${slug}`)
      .then(res => {
        if (!res.ok) throw new Error('College not found');
        return res.json();
      })
      .then(data => {
        setCollege(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Failed to load college details.');
        setLoading(false);
      });
  }, [slug]);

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

  if (error || !college) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'hsl(var(--text-muted))', background: 'white' }}>
        {error || 'Institution not found.'}
      </div>
    );
  }

  return (
    <CollegeDetail 
      college={college} 
      onNavigateToTab={(tab) => router.push(tab === 'home' ? '/' : `/${tab}`)} 
    />
  );
}
