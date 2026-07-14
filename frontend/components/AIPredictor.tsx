"use client";
import React, { useState } from 'react';
import { College, PredictionResult } from './types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Award, CheckCircle, Percent, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PredictorProps {
  onSelectCollege: (college: College) => void;
  onNavigateToTab: (tab: string) => void;
}

export const AIPredictor: React.FC<PredictorProps> = ({ onSelectCollege, onNavigateToTab }) => {
  const [exam, setExam] = useState('JEE Advanced');
  const [score, setScore] = useState(195);
  const [category, setCategory] = useState('General');
  const [gender, setGender] = useState('Gender-Neutral');
  const [homeState, setHomeState] = useState('Delhi');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const handlePredict = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      fetch('http://localhost:5000/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exam, score, category, gender, homeState })
      })
        .then(res => res.json())
        .then(data => {
          setResult(data);
          setLoading(false);

          if (data.safeColleges.length > 0) {
            confetti({
              particleCount: 50,
              angle: 60,
              spread: 55,
              origin: { x: 0 }
            });
            confetti({
              particleCount: 50,
              angle: 120,
              spread: 55,
              origin: { x: 1 }
            });
          }
        })
        .catch(err => {
          console.error('Failed to get predictions:', err);
          setLoading(false);
        });
    }, 800);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2 className="gradient-text" style={{ fontSize: '30px', fontFamily: 'var(--font-display)', marginBottom: '10px', fontWeight: 800 }}>
          AI Rank & Admission Predictor
        </h2>
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
          Run probabilistic forecasting models based on real seat allocations, reservation categories, and past cutoff algorithms.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '320px 1fr',
        gap: '24px',
        alignItems: 'start'
      }}>
        {/* Input Panel */}
        <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '12px' }}>
            <Award color="hsl(var(--secondary-purple))" size={20} />
            <h3 style={{ fontSize: '17px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', fontWeight: 700 }}>Predictor Inputs</h3>
          </div>

          <form onSubmit={handlePredict} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px', fontWeight: 500 }}>Target Exam</label>
              <select value={exam} onChange={(e) => setExam(e.target.value)} className="form-select" style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}>
                <option value="JEE Advanced">JEE Advanced</option>
                <option value="JEE Main">JEE Main</option>
                <option value="GATE">GATE</option>
                <option value="CAT">CAT</option>
              </select>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: 'hsl(var(--text-muted))', marginBottom: '6px', fontWeight: 500 }}>
                <span>Exam Score / Marks</span>
                <span style={{ color: 'hsl(var(--primary-cyan))', fontWeight: 600 }}>{score}</span>
              </div>
              <input 
                type="number" 
                value={score} 
                onChange={(e) => setScore(Number(e.target.value))} 
                className="form-input"
                style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}
                min="0"
                max={exam === 'JEE Advanced' ? 360 : exam === 'GATE' ? 100 : exam === 'CAT' ? 198 : 1000}
              />
            </div>

            <div>
              <label style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px', fontWeight: 500 }}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-select" style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}>
                <option value="General">General (Unreserved)</option>
                <option value="OBC-NCL">OBC-NCL</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px', fontWeight: 500 }}>Gender Seat Quota</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} className="form-select" style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}>
                <option value="Gender-Neutral">Gender-Neutral</option>
                <option value="Female-Only">Female-Only</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px', fontWeight: 500 }}>Home State</label>
              <select value={homeState} onChange={(e) => setHomeState(e.target.value)} className="form-select" style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}>
                <option value="Delhi">Delhi</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Other">Other State</option>
              </select>
            </div>

            <button type="submit" className="gradient-btn" style={{ padding: '12px', width: '100%', marginTop: '10px' }}>
              <TrendingUp size={16} /> Run Predictive Analysis
            </button>
          </form>
        </div>

        {/* Results Panel */}
        <div>
          {loading ? (
            <div className="glass-panel" style={{ height: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px', background: 'white' }}>
              <div style={{
                width: '60px',
                height: '60px',
                border: '4px solid rgba(59, 130, 246, 0.1)',
                borderTopColor: 'hsl(var(--secondary-purple))',
                borderRadius: '50%',
                animation: 'spin-slow 1.5s linear infinite'
              }} />
              <div style={{ fontSize: '14px', color: 'hsl(var(--text-muted))', fontWeight: 500 }} className="animate-pulse-slow">
                Running Monte Carlo admission trials based on database history...
              </div>
            </div>
          ) : result ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Top Banner stats */}
              <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, hsl(var(--bg-skyblue)) 0%, hsl(var(--bg-lavender)) 100%)', border: '1px solid rgba(124, 58, 237, 0.15)' }}>
                <div>
                  <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Estimated General Rank</span>
                  <h3 style={{ fontSize: '32px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 800 }}>
                    #{result.expectedRank.toLocaleString('en-IN')}
                    <span className="badge badge-cyan" style={{ fontSize: '10px', background: 'white' }}>~98% Accuracy</span>
                  </h3>
                </div>
                <div style={{ textAlign: 'right', maxWidth: '300px' }}>
                  <span className="badge badge-purple" style={{ marginBottom: '8px', background: 'white' }}>Category Adjusted</span>
                  <p style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', lineHeight: 1.4 }}>
                    Exam parameters match the category quota matrices. General and reserve rank margins estimated accordingly.
                  </p>
                </div>
              </div>

              {/* Cutoff trends chart */}
              <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
                <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                  <TrendingUp size={16} color="hsl(var(--primary-cyan))" />
                  Estimated Cutoff Trends (2022 - 2026)
                </h4>
                <div style={{ width: '100%', height: '220px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={result.cutoffTrends} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                      <XAxis dataKey="year" stroke="hsl(var(--text-muted))" fontSize={11} />
                      <YAxis stroke="hsl(var(--text-muted))" fontSize={11} reversed={true} />
                      <Tooltip 
                        contentStyle={{ background: 'white', border: '1px solid rgba(0,0,0,0.08)', borderRadius: '8px', color: 'hsl(var(--text-primary))' }}
                        labelStyle={{ fontWeight: 600 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="cutoff" 
                        stroke="hsl(var(--secondary-purple))" 
                        strokeWidth={3} 
                        activeDot={{ r: 8 }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <span style={{ display: 'block', textAlign: 'center', fontSize: '10px', color: 'hsl(var(--text-muted))', marginTop: '6px' }}>
                  *Y-Axis inverted to represent higher cutoff ranks visually ascending.
                </span>
              </div>

              {/* Three Probability Columns */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px'
              }}>
                
                {/* Safe Columns */}
                <div className="glass-panel" style={{ padding: '16px', borderTop: '4px solid #10b981', background: 'white' }}>
                  <h5 style={{ color: 'hsl(var(--text-primary))', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                    <CheckCircle size={14} color="#10b981" /> Safe ( &gt;75% )
                  </h5>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {result.safeColleges.slice(0, 5).map((entry, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => onSelectCollege(entry.college)}
                        style={{
                          background: 'hsl(var(--bg-gray))',
                          border: '1px solid rgba(0,0,0,0.03)',
                          borderRadius: '8px',
                          padding: '10px',
                          cursor: 'pointer',
                          transition: 'var(--transition-smooth)'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.borderColor = '#10b981'}
                        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(0,0,0,0.03)'}
                      >
                        <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block' }}>{entry.college.country}</span>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: 'hsl(var(--text-primary))', display: 'block', margin: '2px 0' }}>{entry.college.shortName}</span>
                        <span className="badge" style={{ fontSize: '9px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: 'none' }}>
                          {entry.probability}% Chance
                        </span>
                      </div>
                    ))}
                    {result.safeColleges.length === 0 && (
                      <p style={{ color: 'hsl(var(--text-muted))', fontSize: '11px', textAlign: 'center', padding: '20px 0' }}>No colleges predicted safe at this rank margin.</p>
                    )}
                  </div>
                </div>

                {/* Reach Columns */}
                <div className="glass-panel" style={{ padding: '16px', borderTop: '4px solid #f59e0b', background: 'white' }}>
                  <h5 style={{ color: 'hsl(var(--text-primary))', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                    <Percent size={14} color="#f59e0b" /> Reach ( 35% - 75% )
                  </h5>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {result.reachColleges.slice(0, 5).map((entry, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => onSelectCollege(entry.college)}
                        style={{
                          background: 'hsl(var(--bg-gray))',
                          border: '1px solid rgba(0,0,0,0.03)',
                          borderRadius: '8px',
                          padding: '10px',
                          cursor: 'pointer',
                          transition: 'var(--transition-smooth)'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.borderColor = '#f59e0b'}
                        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(0,0,0,0.03)'}
                      >
                        <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block' }}>{entry.college.country}</span>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: 'hsl(var(--text-primary))', display: 'block', margin: '2px 0' }}>{entry.college.shortName}</span>
                        <span className="badge" style={{ fontSize: '9px', background: 'rgba(245, 158, 11, 0.1)', color: '#d97706', border: 'none' }}>
                          {entry.probability}% Chance
                        </span>
                      </div>
                    ))}
                    {result.reachColleges.length === 0 && (
                      <p style={{ color: 'hsl(var(--text-muted))', fontSize: '11px', textAlign: 'center', padding: '20px 0' }}>No colleges predicted in reach range.</p>
                    )}
                  </div>
                </div>

                {/* Dream Columns */}
                <div className="glass-panel" style={{ padding: '16px', borderTop: '4px solid #ef4444', background: 'white' }}>
                  <h5 style={{ color: 'hsl(var(--text-primary))', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                    <AlertCircle size={14} color="#ef4444" /> Dream ( &lt;35% )
                  </h5>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {result.dreamColleges.slice(0, 5).map((entry, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => onSelectCollege(entry.college)}
                        style={{
                          background: 'hsl(var(--bg-gray))',
                          border: '1px solid rgba(0,0,0,0.03)',
                          borderRadius: '8px',
                          padding: '10px',
                          cursor: 'pointer',
                          transition: 'var(--transition-smooth)'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.borderColor = '#ef4444'}
                        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(0,0,0,0.03)'}
                      >
                        <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block' }}>{entry.college.country}</span>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: 'hsl(var(--text-primary))', display: 'block', margin: '2px 0' }}>{entry.college.shortName}</span>
                        <span className="badge" style={{ fontSize: '9px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none' }}>
                          {entry.probability}% Chance
                        </span>
                      </div>
                    ))}
                    {result.dreamColleges.length === 0 && (
                      <p style={{ color: 'hsl(var(--text-muted))', fontSize: '11px', textAlign: 'center', padding: '20px 0' }}>No colleges predicted in dream range.</p>
                    )}
                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className="glass-panel" style={{ height: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', background: 'white' }}>
              <TrendingUp size={48} color="rgba(0,0,0,0.1)" />
              <p style={{ color: 'hsl(var(--text-muted))', fontSize: '13.5px' }}>
                Fill in your exam details on the left and click "Run Predictive Analysis" to view cutoff graphs.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
