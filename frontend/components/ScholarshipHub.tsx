"use client";
import React, { useState, useEffect } from 'react';
import { Scholarship } from './types';
import { Award, CheckCircle, IndianRupee, Sparkles, Filter } from 'lucide-react';
import confetti from 'canvas-confetti';

export const ScholarshipHub: React.FC = () => {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [income, setIncome] = useState(300000);
  const [gpa, setGpa] = useState(8.5);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<{ scholarship: Scholarship; percent: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/scholarships')
      .then(res => res.json())
      .then(data => {
        setScholarships(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load scholarships:', err);
        setLoading(false);
      });
  }, []);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setChecked(true);

    const eligibilityResults = scholarships.map(sch => {
      let percent = 50;
      if (sch.category === 'Government') {
        if (income < 250000) percent = 95;
        else if (income < 600000) percent = 70;
        else percent = 20;
      } else if (sch.category === 'International') {
        if (gpa > 9.2) percent = 90;
        else if (gpa > 8.0) percent = 60;
        else percent = 15;
      } else {
        if (gpa > 8.5 && income < 800000) percent = 85;
        else if (gpa > 7.5) percent = 55;
        else percent = 30;
      }

      return { scholarship: sch, percent };
    }).sort((a,b) => b.percent - a.percent);

    setResults(eligibilityResults);

    if (eligibilityResults.some(r => r.percent >= 85)) {
      confetti({
        particleCount: 60,
        spread: 50,
        origin: { y: 0.8 },
        colors: ['#3b82f6', '#10b981']
      });
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2 className="gradient-text" style={{ fontSize: '30px', fontFamily: 'var(--font-display)', marginBottom: '10px', fontWeight: 800 }}>
          Scholarship & Financial Aid Hub
        </h2>
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
          Verify qualifications across government, private, and international grants to support your academic expenses.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '320px 1fr',
        gap: '24px',
        alignItems: 'start'
      }}>
        {/* Input Panel */}
        <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
            <Filter size={15} color="hsl(var(--secondary-purple))" />
            <h4 style={{ color: 'hsl(var(--text-primary))', fontSize: '15px', fontFamily: 'var(--font-display)', fontWeight: 700 }}>Financial Profile</h4>
          </div>

          <form onSubmit={handleCheck} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'hsl(var(--text-muted))', marginBottom: '4px' }}>
                <span>Annual Family Income (INR)</span>
                <span style={{ color: 'hsl(var(--primary-cyan))', fontWeight: 600 }}>₹{(income / 100000).toFixed(1)}L</span>
              </div>
              <input 
                type="range" 
                min="100000" 
                max="2000000" 
                step="50000"
                value={income} 
                onChange={(e) => setIncome(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'hsl(var(--primary-cyan))' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'hsl(var(--text-muted))', marginBottom: '4px' }}>
                <span>Academic CGPA / GPA</span>
                <span style={{ color: 'hsl(var(--primary-cyan))', fontWeight: 600 }}>{gpa.toFixed(1)}</span>
              </div>
              <input 
                type="range" 
                min="5.0" 
                max="10.0" 
                step="0.1"
                value={gpa} 
                onChange={(e) => setGpa(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'hsl(var(--primary-cyan))' }}
              />
            </div>

            <button type="submit" className="gradient-btn" style={{ width: '100%', padding: '10px', fontSize: '12px' }}>
              <Sparkles size={13} /> Compute Eligibility
            </button>
          </form>
        </div>

        {/* Listings / Results */}
        <div>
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
          ) : checked ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {results.map((r, index) => (
                <div key={r.scholarship.id} className="glass-panel" style={{ padding: '20px', borderLeft: r.percent >= 75 ? '4px solid #10b981' : '1px solid rgba(0,0,0,0.06)', background: 'white' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '10px' }}>
                    <div>
                      <span className="badge badge-purple" style={{ fontSize: '9px', marginBottom: '4px' }}>
                        {r.scholarship.category}
                      </span>
                      <h4 style={{ fontSize: '16px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', fontWeight: 800 }}>
                        {r.scholarship.name}
                      </h4>
                      <p style={{ fontSize: '11px', color: 'hsl(var(--text-muted))' }}>Provided by {r.scholarship.provider} • Deadline {r.scholarship.deadline}</p>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span className="badge badge-cyan" style={{ fontSize: '11px', padding: '6px 12px', background: 'hsl(var(--bg-skyblue))' }}>
                        {r.percent}% Qualified
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: 'hsl(var(--bg-gray))', padding: '10px', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.03)' }}>
                    <div>
                      <span style={{ display: 'block', fontSize: '10px', color: 'hsl(var(--text-muted))' }}>Grant Amount</span>
                      <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'hsl(var(--text-primary))' }}>{r.scholarship.amount}</span>
                    </div>
                    <div>
                      <span style={{ display: 'block', fontSize: '10px', color: 'hsl(var(--text-muted))' }}>Target Parameters</span>
                      <span style={{ fontSize: '11px', color: 'hsl(var(--text-primary))' }}>{r.scholarship.criteria}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {scholarships.map(sch => (
                <div key={sch.id} className="glass-panel" style={{ padding: '20px', background: 'white' }}>
                  <span className="badge badge-cyan" style={{ fontSize: '9px', marginBottom: '4px' }}>{sch.category}</span>
                  <h4 style={{ fontSize: '16px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', fontWeight: 800 }}>{sch.name}</h4>
                  <p style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', marginBottom: '10px' }}>Provided by {sch.provider} • Deadline {sch.deadline}</p>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', background: 'hsl(var(--bg-gray))', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', border: '1px solid rgba(0,0,0,0.03)' }}>
                    <div>
                      <span style={{ color: 'hsl(var(--text-muted))' }}>Grant Amount:</span> <strong style={{ color: 'hsl(var(--text-primary))' }}>{sch.amount}</strong>
                    </div>
                    <div>
                      <span style={{ color: 'hsl(var(--text-muted))' }}>Eligibility:</span> <span style={{ color: 'hsl(var(--text-primary))' }}>{sch.criteria}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
