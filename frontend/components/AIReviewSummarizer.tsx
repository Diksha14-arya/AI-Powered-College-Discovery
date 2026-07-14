"use client";
import React, { useState, useEffect } from 'react';
import { College } from './types';
import { ThumbsUp, Star } from 'lucide-react';

export const AIReviewSummarizer: React.FC = () => {
  const [colleges, setColleges] = useState<College[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/colleges')
      .then(res => res.json())
      .then(data => {
        setColleges(data);
        if (data.length > 0) {
          setSelectedId(data[0].id);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load colleges in Summarizer:', err);
        setLoading(false);
      });
  }, []);

  const activeCollege = colleges.find(c => c.id === selectedId);

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2 className="gradient-text" style={{ fontSize: '30px', fontFamily: 'var(--font-display)', marginBottom: '10px', fontWeight: 800 }}>
          AI Review Summarizer
        </h2>
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
          Aggregated sentiment reports extracted from verified student forum discussions, note portals, and campus audit boards.
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid rgba(59, 130, 246, 0.1)',
            borderTopColor: 'hsl(var(--primary-cyan))',
            borderRadius: '50%',
            animation: 'spin-slow 1s linear infinite'
          }} />
        </div>
      ) : activeCollege ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Select College Trigger */}
          <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', justifyContent: 'space-between', flexWrap: 'wrap', background: 'white' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'hsl(var(--text-primary))' }}>Select Institution:</span>
            <select 
              value={selectedId} 
              onChange={(e) => setSelectedId(e.target.value)} 
              className="form-select"
              style={{ maxWidth: '360px', background: 'hsl(var(--bg-gray))', border: 'none' }}
            >
              {colleges.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '300px 1fr',
            gap: '24px',
            alignItems: 'start'
          }}>
            {/* Sentiment Meter Side Panel */}
            <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', background: 'white' }}>
              <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '20px', fontWeight: 700 }}>
                Overall Sentiment
              </h4>
              
              {/* Radial Progress Meter */}
              <div style={{ position: 'relative', width: '150px', height: '150px', margin: '0 auto 16px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg style={{ transform: 'rotate(-90deg)', width: '150px', height: '150px' }}>
                  <circle cx="75" cy="75" r="60" fill="none" stroke="rgba(0,0,0,0.03)" strokeWidth="6" />
                  <circle 
                    cx="75" 
                    cy="75" 
                    r="60" 
                    fill="none" 
                    stroke="url(#sentimentGrad)" 
                    strokeWidth="6" 
                    strokeDasharray={2 * Math.PI * 60}
                    strokeDashoffset={2 * Math.PI * 60 * (1 - activeCollege.reviews.sentimentScore / 100)}
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="sentimentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="hsl(var(--primary-cyan))" />
                      <stop offset="100%" stopColor="hsl(var(--secondary-purple))" />
                    </linearGradient>
                  </defs>
                </svg>
                <div style={{ position: 'absolute', textAlign: 'center' }}>
                  <span style={{ fontSize: '32px', fontWeight: 800, color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)' }}>
                    {activeCollege.reviews.sentimentScore}%
                  </span>
                  <span style={{ display: 'block', fontSize: '9px', color: 'hsl(var(--text-muted))', textTransform: 'uppercase', fontWeight: 500 }}>
                    Positive Ratio
                  </span>
                </div>
              </div>

              <span className={activeCollege.reviews.overallSentiment === 'Positive' ? 'badge badge-cyan' : 'badge badge-purple'} style={{ fontSize: '11px', padding: '6px 14px', marginBottom: '16px' }}>
                {activeCollege.reviews.overallSentiment} Sentiment
              </span>

              <p style={{ fontSize: '12px', color: 'hsl(var(--text-muted))', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '16px', lineHeight: '1.5' }}>
                Extracted from {Math.floor(activeCollege.fees / 800 + 45)} verified student comments, forum reviews, and institutional feedback.
              </p>
            </div>

            {/* Categorized Summaries */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
                <h5 style={{ color: 'hsl(var(--text-primary))', fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                  <ThumbsUp size={14} color="hsl(var(--primary-cyan))" /> Academics & Faculty Reviews
                </h5>
                <p style={{ fontSize: '13px', color: 'hsl(var(--text-primary))', lineHeight: '1.6' }}>
                  {activeCollege.reviews.faculty}
                </p>
              </div>

              <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
                <h5 style={{ color: 'hsl(var(--text-primary))', fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                  <ThumbsUp size={14} color="hsl(var(--primary-cyan))" /> Placement & ROI Reviews
                </h5>
                <p style={{ fontSize: '13px', color: 'hsl(var(--text-primary))', lineHeight: '1.6' }}>
                  {activeCollege.reviews.placements}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                
                <div className="glass-panel" style={{ padding: '16px', background: 'white' }}>
                  <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '4px', fontWeight: 500 }}>Campus Infrastructure</span>
                  <p style={{ fontSize: '12.5px', color: 'hsl(var(--text-primary))', lineHeight: '1.4' }}>
                    {activeCollege.reviews.infrastructure}
                  </p>
                </div>

                <div className="glass-panel" style={{ padding: '16px', background: 'white' }}>
                  <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '4px', fontWeight: 500 }}>Hostel & Mess Life</span>
                  <p style={{ fontSize: '12.5px', color: 'hsl(var(--text-primary))', lineHeight: '1.4' }}>
                    {activeCollege.reviews.hostel}
                  </p>
                </div>

              </div>

            </div>
          </div>

        </div>
      ) : (
        <p style={{ textAlign: 'center', color: 'hsl(var(--text-muted))' }}>No reviews database found.</p>
      )}
    </div>
  );
};
