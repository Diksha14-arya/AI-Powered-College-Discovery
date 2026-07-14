"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { College } from '../../components/types';
import { Heart, Trash2, Columns, ArrowRight, Star, LogOut, Shield } from 'lucide-react';

interface SavedComparison {
  id: string;
  collegeSlugs: string;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ email: string; name: string; role: string } | null>(null);
  const [colleges, setColleges] = useState<College[]>([]);
  const [comparisons, setComparisons] = useState<SavedComparison[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please sign in to access your personal dashboard.');
        setLoading(false);
        return;
      }

      // Fetch User Info
      const meRes = await fetch('http://localhost:5000/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!meRes.ok) throw new Error('Session expired. Please log in again.');
      const meData = await meRes.json();
      setUser(meData);

      // Fetch Saved Colleges
      const savedCollegesRes = await fetch('http://localhost:5000/api/users/saved', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (savedCollegesRes.ok) {
        const cData = await savedCollegesRes.json();
        setColleges(cData);
      }

      // Fetch Saved Comparisons
      const savedComparisonsRes = await fetch('http://localhost:5000/api/comparisons', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (savedComparisonsRes.ok) {
        const compData = await savedComparisonsRes.json();
        setComparisons(compData);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRemoveCollege = async (collegeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await fetch(`http://localhost:5000/api/colleges/${collegeId}/save`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to unsave');
      setColleges(prev => prev.filter(c => c.id !== collegeId));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/auth');
  };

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

  if (error || !user) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', maxWidth: '500px', margin: '60px auto', background: 'white' }}>
        <h4 style={{ color: 'hsl(var(--text-primary))', marginBottom: '12px', fontWeight: 700 }}>Access Denied</h4>
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '13.5px', marginBottom: '20px' }}>{error || 'Access requires active portal authorization.'}</p>
        <button onClick={() => router.push('/auth')} className="gradient-btn" style={{ padding: '8px 20px', fontSize: '13px' }}>
          Access Portal
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Dashboard Top Frame */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', background: 'linear-gradient(135deg, hsl(var(--bg-skyblue) / 0.3) 0%, hsl(var(--bg-lavender) / 0.3) 100%)' }}>
        <div>
          <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', textTransform: 'uppercase', letterSpacing: '0.04em' }}>User Dashboard</span>
          <h2 style={{ fontSize: '26px', fontFamily: 'var(--font-display)', color: 'hsl(var(--text-primary))', fontWeight: 800, marginTop: '4px' }}>
            Welcome back, {user.name || user.email.split('@')[0]}!
          </h2>
          <span className="badge badge-purple" style={{ fontSize: '10px', marginTop: '6px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Shield size={10} /> Role Class: {user.role}
          </span>
        </div>

        <button onClick={handleLogout} className="outline-btn" style={{ padding: '8px 16px', fontSize: '12px', background: 'white' }}>
          <LogOut size={13} /> Logout Session
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px', alignItems: 'start' }}>
        
        {/* Left Side: Saved Colleges */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Heart size={18} color="#ff007f" fill="#ff007f" />
            <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-display)', fontWeight: 700 }}>Bookmarked Colleges</h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {colleges.map((college) => (
              <div 
                key={college.id} 
                className="glass-panel"
                onClick={() => router.push(`/college/${college.slug || college.id}`)}
                style={{ 
                  padding: '16px', 
                  cursor: 'pointer', 
                  background: 'white', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  justifyContent: 'space-between',
                  height: '160px',
                  transition: 'var(--transition-smooth)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.borderColor = 'hsl(var(--primary-cyan))';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0px)';
                  e.currentTarget.style.borderColor = 'rgba(0,0,0,0.06)';
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <span className="badge badge-purple" style={{ fontSize: '8px' }}>{college.type}</span>
                    <button 
                      onClick={(e) => handleRemoveCollege(college.id, e)}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-muted))' }}
                      title="Remove Bookmark"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <h4 style={{ color: 'hsl(var(--text-primary))', fontSize: '15px', fontFamily: 'var(--font-display)', fontWeight: 700, margin: '6px 0 2px 0' }}>
                    {college.name}
                  </h4>
                  <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))' }}>{college.location}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '10px' }}>
                  <span style={{ fontSize: '11.5px', color: 'hsl(var(--primary-cyan))', fontWeight: 600 }}>
                    Avg CTC: {college.avgPackage}
                  </span>
                  <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    Profile Details <ArrowRight size={11} />
                  </span>
                </div>
              </div>
            ))}

            {colleges.length === 0 && (
              <div className="glass-panel" style={{ gridColumn: '1 / -1', padding: '30px', textAlign: 'center', color: 'hsl(var(--text-muted))', background: 'white' }}>
                No saved colleges. Browse the directory to bookmark institutions.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Saved Comparisons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Columns size={18} color="hsl(var(--secondary-purple))" />
            <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-display)', fontWeight: 700 }}>Saved Comparisons</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {comparisons.map((comp) => {
              const slugsList = comp.collegeSlugs.split(',');
              return (
                <div 
                  key={comp.id} 
                  className="glass-panel"
                  style={{ padding: '16px', background: 'white', display: 'flex', flexDirection: 'column', gap: '10px' }}
                >
                  <div>
                    <span style={{ fontSize: '9px', color: 'hsl(var(--text-muted))' }}>
                      Saved: {new Date(comp.createdAt).toLocaleDateString()}
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px' }}>
                      {slugsList.map((slug, idx) => (
                        <span key={idx} className="badge badge-purple" style={{ fontSize: '9px', textTransform: 'capitalize' }}>
                          {slug.replace(/-/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={() => router.push(`/compare?colleges=${comp.collegeSlugs}`)}
                    className="gradient-btn"
                    style={{ width: '100%', padding: '6px', fontSize: '11px', display: 'flex', justifyContent: 'center', gap: '4px' }}
                  >
                    Load Comparison Grid <ArrowRight size={11} />
                  </button>
                </div>
              );
            })}

            {comparisons.length === 0 && (
              <div className="glass-panel" style={{ padding: '30px', textAlign: 'center', color: 'hsl(var(--text-muted))', background: 'white', fontSize: '12.5px' }}>
                No saved comparisons found. Select colleges inside directory to compare.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
