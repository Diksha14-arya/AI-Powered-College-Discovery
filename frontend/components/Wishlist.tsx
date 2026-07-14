"use client";
import React, { useState, useEffect } from 'react';
import { College } from './types';
import { Heart, ArrowRight, Trash2 } from 'lucide-react';

interface WishlistProps {
  onSelectCollege: (college: College) => void;
}

export const Wishlist: React.FC<WishlistProps> = ({ onSelectCollege }) => {
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSavedColleges = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please sign in to view your wishlist.');
        setLoading(false);
        return;
      }

      const response = await fetch('http://localhost:5000/api/users/saved', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to load saved colleges');
      }

      const data = await response.json();
      setColleges(data);
    } catch (err: any) {
      setError(err.message || 'Error occurred while fetching data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedColleges();
  }, []);

  const handleRemove = async (collegeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`http://localhost:5000/api/colleges/${collegeId}/save`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to remove bookmark');
      }

      setColleges(prev => prev.filter(c => c.id !== collegeId));
    } catch (err: any) {
      alert(err.message || 'Could not remove college from wishlist');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid rgba(59, 130, 246, 0.1)',
          borderTopColor: 'hsl(var(--primary-cyan))',
          borderRadius: '50%',
          animation: 'spin-slow 1s linear infinite'
        }} />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', color: '#ef4444', padding: '40px' }}>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2 className="gradient-text" style={{ fontSize: '30px', fontFamily: 'var(--font-display)', marginBottom: '10px', fontWeight: 800 }}>
          My Saved College Wishlist
        </h2>
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '15px' }}>
          Your bookmarked institutions. Quick access to details and 3D virtual campus twins.
        </p>
      </div>

      {colleges.length === 0 ? (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', background: 'white' }}>
          <Heart size={48} color="rgba(0,0,0,0.1)" style={{ marginBottom: '16px' }} />
          <h4 style={{ color: 'hsl(var(--text-primary))', marginBottom: '8px', fontWeight: 700 }}>Your Wishlist is Empty</h4>
          <p style={{ color: 'hsl(var(--text-muted))', fontSize: '13px', maxWidth: '400px', margin: '0 auto' }}>
            Browse colleges on the Globe or Discover directory, and click the bookmark button to save them here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {colleges.map((college) => (
            <div 
              key={college.id} 
              className="glass-panel" 
              onClick={() => onSelectCollege(college)}
              style={{ 
                padding: '20px', 
                cursor: 'pointer', 
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '180px',
                background: 'white'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.borderColor = 'hsl(var(--primary-cyan))';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0px)';
                e.currentTarget.style.borderColor = 'rgba(0,0,0,0.06)';
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className="badge badge-cyan" style={{ fontSize: '9px', marginBottom: '8px' }}>
                    {college.country}
                  </span>
                  <button 
                    onClick={(e) => handleRemove(college.id, e)}
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-muted))' }}
                    title="Remove Bookmark"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <h4 style={{ color: 'hsl(var(--text-primary))', fontSize: '16px', fontFamily: 'var(--font-display)', margin: '4px 0', fontWeight: 800 }}>
                  {college.name}
                </h4>
                <p style={{ color: 'hsl(var(--text-muted))', fontSize: '11.5px' }}>
                  {college.location}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '12px' }}>
                <span style={{ fontSize: '12px', color: 'hsl(var(--primary-cyan))', fontWeight: 600 }}>
                  {college.avgPackage} Avg. Pkg
                </span>
                <span style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  View Twin <ArrowRight size={12} />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
