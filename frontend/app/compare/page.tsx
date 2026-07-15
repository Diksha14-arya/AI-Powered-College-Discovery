"use client";
import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Star, ShieldCheck, X, Sparkles, MapPin, Building2, Plus, ArrowLeft } from 'lucide-react';

function CompareMatrix() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const collegeParam = searchParams?.get('colleges') || '';

  const [colleges, setColleges] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!collegeParam) {
      setColleges([]);
      return;
    }

    setLoading(true);
    setError('');

    const slugs = collegeParam.split(',').filter(Boolean);
    
    // Fetch details for all selected colleges concurrently
    Promise.all(
      slugs.map(slug =>
        fetch(`/api/colleges/${slug}`)
          .then(res => {
            if (!res.ok) throw new Error(`Failed to load ${slug}`);
            return res.json();
          })
      )
    )
      .then(data => {
        setColleges(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Failed to load comparison data. Please try again.');
        setLoading(false);
      });
  }, [collegeParam]);

  const handleRemoveCollege = (slugToRemove: string) => {
    const updatedSlugs = colleges
      .filter(c => c.slug !== slugToRemove)
      .map(c => c.slug)
      .join(',');
    
    router.push(updatedSlugs ? `/compare?colleges=${updatedSlugs}` : '/colleges');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', color: '#ffffff', minHeight: '80vh' }}>
      
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <button 
            onClick={() => router.push('/colleges')}
            style={{ background: 'transparent', border: 'none', color: '#8b5cf6', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}
          >
            <ArrowLeft size={13} /> Back to Directory
          </button>
          <h1 style={{ fontSize: '26px', fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={20} color="#c084fc" /> College Comparison Matrix
          </h1>
        </div>
        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
          Comparing {colleges.length} of 3 institutions
        </span>
      </div>

      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', border: '3px solid rgba(255,255,255,0.06)', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
          <span style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.04em' }}>LOADING COMPARISON DATA...</span>
        </div>
      )}

      {error && (
        <div style={{ padding: '20px', background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.2)', borderRadius: '12px', color: '#ff3b30', fontSize: '12.5px' }}>
          {error}
        </div>
      )}

      {!loading && !error && colleges.length === 0 && (
        <div style={{ padding: '60px', textAlign: 'center', background: '#0e1420', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <Building2 size={36} color="rgba(255,255,255,0.2)" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '15px', fontWeight: 'bold' }}>No Colleges Selected for Comparison</h3>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', marginTop: '6px' }}>Select up to three colleges from the search directory to compare them side by side.</p>
          <button onClick={() => router.push('/colleges')} className="gradient-btn" style={{ marginTop: '20px', padding: '8px 18px', fontSize: '12px' }}>
            Browse Colleges
          </button>
        </div>
      )}

      {!loading && !error && colleges.length > 0 && (
        <div style={{
          background: '#0e1420',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '24px',
          overflow: 'hidden'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.015)' }}>
                {/* Column 1: Row Name Header Label */}
                <th style={{ width: '200px', borderRight: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)' }} />
                
                {/* Dynamically render college columns headers */}
                {colleges.map(c => {
                  const verifiedMap = JSON.parse(c.isVerifiedData || '{}');
                  return (
                    <th 
                      key={c.id}
                      style={{
                        padding: '24px 20px',
                        textAlign: 'left',
                        verticalAlign: 'top',
                        borderRight: '1px solid rgba(255,255,255,0.06)',
                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                        position: 'relative'
                      }}
                    >
                      <button 
                        onClick={() => handleRemoveCollege(c.slug)}
                        style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(255,255,255,0.04)', border: 'none', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}
                        onMouseEnter={(e) => e.currentTarget.style.color = '#ff3b30'}
                        onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
                      >
                        <X size={11} />
                      </button>

                      <span style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', color: '#8b5cf6' }}>{c.type}</span>
                      <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#ffffff', marginTop: '4px', lineHeight: 1.3 }}>{c.name}</h3>
                      <p style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '6px' }}>
                        <MapPin size={10} /> {c.city}, {c.state}
                      </p>

                      {verifiedMap.fees && (
                        <span style={{ display: 'inline-flex', background: 'rgba(16,185,129,0.12)', color: '#10b981', fontSize: '8.5px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px', marginTop: '8px', alignItems: 'center', gap: '2px' }}>
                          <ShieldCheck size={8} /> VERIFIED
                        </span>
                      )}
                    </th>
                  );
                })}

                {/* Fill empty comparison columns to make table sizing consistent */}
                {colleges.length < 3 && Array.from({ length: 3 - colleges.length }).map((_, idx) => (
                  <th 
                    key={idx}
                    onClick={() => router.push('/colleges')}
                    style={{
                      borderBottom: '1px solid rgba(255,255,255,0.06)',
                      borderRight: idx === 0 && colleges.length === 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                      textAlign: 'center',
                      verticalAlign: 'middle',
                      cursor: 'pointer',
                      background: 'rgba(255,255,255,0.005)'
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.2)' }}>
                      <Plus size={18} />
                      <span style={{ fontSize: '11px', fontWeight: 600 }}>Add College</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              
              {/* Row: NIRF Rank */}
              <tr style={rowStyle}>
                <td style={rowHeaderStyle}>NIRF Ranking</td>
                {colleges.map(c => (
                  <td key={c.id} style={rowColStyle}>
                    <strong style={{ color: '#fff', fontSize: '14px' }}>#{c.nirfRank}</strong>
                  </td>
                ))}
                {colleges.length < 3 && Array.from({ length: 3 - colleges.length }).map((_, i) => <td key={i} style={rowColStyle} />)}
              </tr>

              {/* Row: Rating */}
              <tr style={rowStyle}>
                <td style={rowHeaderStyle}>User Rating</td>
                {colleges.map(c => (
                  <td key={c.id} style={rowColStyle}>
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#f59e0b' }}>
                      <Star size={13} fill="#f59e0b" color="#f59e0b" /> {c.rating}
                    </strong>
                  </td>
                ))}
                {colleges.length < 3 && Array.from({ length: 3 - colleges.length }).map((_, i) => <td key={i} style={rowColStyle} />)}
              </tr>

              {/* Row: Established */}
              <tr style={rowStyle}>
                <td style={rowHeaderStyle}>Established Year</td>
                {colleges.map(c => (
                  <td key={c.id} style={rowColStyle}>{c.establishedYear || 'N/A'}</td>
                ))}
                {colleges.length < 3 && Array.from({ length: 3 - colleges.length }).map((_, i) => <td key={i} style={rowColStyle} />)}
              </tr>

              {/* Row: Fees Range */}
              <tr style={rowStyle}>
                <td style={rowHeaderStyle}>Annual Fees Range</td>
                {colleges.map(c => (
                  <td key={c.id} style={rowColStyle}>
                    <span style={{ color: '#3b82f6', fontWeight: 600 }}>₹{(c.feesMin / 100000).toFixed(1)}L - ₹{(c.feesMax / 100000).toFixed(1)}L</span>
                  </td>
                ))}
                {colleges.length < 3 && Array.from({ length: 3 - colleges.length }).map((_, i) => <td key={i} style={rowColStyle} />)}
              </tr>

              {/* Row: Average Placement */}
              <tr style={rowStyle}>
                <td style={rowHeaderStyle}>Avg Placement Package</td>
                {colleges.map(c => {
                  const latestPlacement = c.placements?.[0];
                  return (
                    <td key={c.id} style={rowColStyle}>
                      {latestPlacement ? (
                        <strong style={{ color: '#10b981' }}>{latestPlacement.avgPackage} LPA</strong>
                      ) : (
                        <span style={{ color: 'rgba(255,255,255,0.3)' }}>N/A</span>
                      )}
                    </td>
                  );
                })}
                {colleges.length < 3 && Array.from({ length: 3 - colleges.length }).map((_, i) => <td key={i} style={rowColStyle} />)}
              </tr>

              {/* Row: Highest Placement */}
              <tr style={rowStyle}>
                <td style={rowHeaderStyle}>Highest Package</td>
                {colleges.map(c => {
                  const latestPlacement = c.placements?.[0];
                  return (
                    <td key={c.id} style={rowColStyle}>
                      {latestPlacement ? (
                        <strong style={{ color: '#8b5cf6' }}>{latestPlacement.highestPackage} LPA</strong>
                      ) : (
                        <span style={{ color: 'rgba(255,255,255,0.3)' }}>N/A</span>
                      )}
                    </td>
                  );
                })}
                {colleges.length < 3 && Array.from({ length: 3 - colleges.length }).map((_, i) => <td key={i} style={rowColStyle} />)}
              </tr>

              {/* Row: Courses count */}
              <tr style={rowStyle}>
                <td style={rowHeaderStyle}>Courses Count</td>
                {colleges.map(c => (
                  <td key={c.id} style={rowColStyle}>{c.courses?.length || 0} Programs</td>
                ))}
                {colleges.length < 3 && Array.from({ length: 3 - colleges.length }).map((_, i) => <td key={i} style={rowColStyle} />)}
              </tr>

            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}

const rowStyle: React.CSSProperties = {
  borderBottom: '1px solid rgba(255,255,255,0.06)'
};

const rowHeaderStyle: React.CSSProperties = {
  padding: '16px 20px',
  fontWeight: 700,
  color: 'rgba(255,255,255,0.4)',
  borderRight: '1px solid rgba(255,255,255,0.06)',
  letterSpacing: '0.01em'
};

const rowColStyle: React.CSSProperties = {
  padding: '16px 20px',
  borderRight: '1px solid rgba(255,255,255,0.06)'
};

export default function ComparePage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px', gap: '12px', color: '#fff' }}>
        <div style={{ width: '36px', height: '36px', border: '3px solid rgba(255,255,255,0.06)', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
        <span>Loading Comparison Matrix...</span>
      </div>
    }>
      <CompareMatrix />
    </Suspense>
  );
}
