"use client";
import React from 'react';
import useSWR from 'swr';
import { useRouter } from 'next/navigation';
import { Heart, Star, Sparkles, Building, Trash, GraduationCap, Grid } from 'lucide-react';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function SavedPage() {
  const router = useRouter();
  const { data: favorites, error, isLoading, mutate } = useSWR('/api/favorites', fetcher);

  const handleRemoveFavorite = async (e: React.MouseEvent, collegeId: string) => {
    e.stopPropagation();
    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collegeId })
      });
      if (res.ok) {
        mutate();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', color: '#ffffff', minHeight: '80vh' }}>
      
      {/* Header block */}
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '14px' }}>
        <Sparkles size={18} color="#c084fc" />
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.01em' }}>Student Dashboard</h1>
          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>Access your saved universities, roadmaps and document lockers.</p>
        </div>
      </div>

      {/* Favorites listings section */}
      <div>
        <h2 style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Heart size={14} color="#ef4444" fill="#ef4444" /> Saved Universities
        </h2>

        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
            <div style={{ width: '30px', height: '30px', border: '3px solid rgba(255,255,255,0.06)', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
          </div>
        ) : (
          <>
            {!favorites || favorites.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', background: '#0e1420', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <Building size={28} color="rgba(255,255,255,0.15)" style={{ margin: '0 auto 12px' }} />
                <span style={{ display: 'block', fontSize: '12.5px', color: 'rgba(255,255,255,0.4)' }}>You haven't bookmarked any universities yet.</span>
                <button onClick={() => router.push('/colleges')} className="gradient-btn" style={{ marginTop: '16px', padding: '6px 14px', fontSize: '11px' }}>
                  Explore Directory
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
                {favorites.map((fav: any) => (
                  <div 
                    key={fav.id}
                    onClick={() => router.push(`/college/${fav.college.slug}`)}
                    style={{
                      background: '#0e1420',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '16px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                  >
                    <div style={{ height: '110px' }}>
                      <img src={fav.college.imageUrl} alt={fav.college.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    
                    <button 
                      onClick={(e) => handleRemoveFavorite(e, fav.college.id)}
                      style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', cursor: 'pointer' }}
                    >
                      <Trash size={11} />
                    </button>

                    <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <h4 style={{ fontSize: '12.5px', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{fav.college.name}</h4>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>{fav.college.city}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', fontSize: '10.5px', color: '#f59e0b', fontWeight: 'bold' }}>
                          <Star size={11} fill="#f59e0b" color="#f59e0b" /> {fav.college.rating}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

    </div>
  );
}
