"use client";
import React, { useState } from 'react';
import { College, RecommendationResult } from './types';
import { Compass, Cpu, CheckCircle, AlertTriangle, Briefcase, IndianRupee, ShieldAlert, Navigation } from 'lucide-react';
import confetti from 'canvas-confetti';

interface RecommendationProps {
  onSelectCollege: (college: College) => void;
  onNavigateToTab: (tab: string) => void;
}

export const AIRecommendation: React.FC<RecommendationProps> = ({ onSelectCollege, onNavigateToTab }) => {
  const [criteria, setCriteria] = useState({
    exam: 'JEE Advanced',
    rank: 1500,
    marks: 185,
    budget: 300000,
    preferredCountry: 'Any',
    preferredCourse: 'Computer Science',
    hostelRequirement: true,
    scholarshipRequirement: false,
    placementPriority: true
  });

  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [results, setResults] = useState<RecommendationResult[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setCriteria(prev => ({ ...prev, [name]: checked }));
    } else {
      setCriteria(prev => ({ 
        ...prev, 
        [name]: name === 'rank' || name === 'marks' || name === 'budget' ? Number(value) : value 
      }));
    }
  };

  const handleRecommend = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const steps = [
      'Scanning historical database cutoff seat matrices...',
      'Analyzing global ROI metrics & placement indices...',
      'Computing compatibility matches for preferred course...',
      'Finalizing recommended career vectors...'
    ];

    let currentStep = 0;
    setLoadingStep(steps[0]);

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setLoadingStep(steps[currentStep]);
      } else {
        clearInterval(interval);
        
        fetch('http://localhost:5000/api/recommendations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(criteria)
        })
          .then(res => res.json())
          .then(data => {
            setResults(data);
            setLoading(false);
            
            confetti({
              particleCount: 80,
              spread: 60,
              origin: { y: 0.8 },
              colors: ['#3b82f6', '#7c3aed', '#ff007f']
            });
          })
          .catch(err => {
            console.error('Failed to get recommendations:', err);
            setLoading(false);
          });
      }
    }, 600);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2 className="gradient-text" style={{ fontSize: '30px', fontFamily: 'var(--font-display)', marginBottom: '10px', fontWeight: 800 }}>
          AI College Recommendation Engine
        </h2>
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
          Input your credentials, preferences, and financial criteria to query database matches powered by predictive analytics.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '320px 1fr',
        gap: '24px',
        alignItems: 'start'
      }}>
        {/* Input Form Panel */}
        <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '12px' }}>
            <Cpu color="hsl(var(--secondary-purple))" size={20} />
            <h3 style={{ fontSize: '17px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', fontWeight: 700 }}>Parameters</h3>
          </div>

          <form onSubmit={handleRecommend} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px', fontWeight: 500 }}>Target Exam</label>
              <select name="exam" value={criteria.exam} onChange={handleInputChange} className="form-select" style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}>
                <option value="JEE Advanced">JEE Advanced (IITs)</option>
                <option value="JEE Main">JEE Main (NITs/IIITs)</option>
                <option value="GATE">GATE (M.Tech Programs)</option>
                <option value="CAT">CAT (IIMs/MBA)</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px', fontWeight: 500 }}>Exam Rank</label>
                <input type="number" name="rank" value={criteria.rank} onChange={handleInputChange} className="form-input" style={{ background: 'hsl(var(--bg-gray))', border: 'none' }} min="1" />
              </div>
              <div>
                <label style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px', fontWeight: 500 }}>Exam Marks</label>
                <input type="number" name="marks" value={criteria.marks} onChange={handleInputChange} className="form-input" style={{ background: 'hsl(var(--bg-gray))', border: 'none' }} min="1" />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px', fontWeight: 500 }}>Preferred Course</label>
              <select name="preferredCourse" value={criteria.preferredCourse} onChange={handleInputChange} className="form-select" style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}>
                <option value="Computer Science">Computer Science / CSE</option>
                <option value="Electrical">Electrical / Electronics</option>
                <option value="Mechanical">Mechanical Engineering</option>
                <option value="Research">Research / Pure Sciences</option>
                <option value="Management">Management (MBA)</option>
              </select>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: 'hsl(var(--text-muted))', marginBottom: '6px', fontWeight: 500 }}>
                <span>Max Annual Fee (INR)</span>
                <span style={{ color: 'hsl(var(--primary-cyan))', fontWeight: 600 }}>
                  ₹{(criteria.budget / 100000).toFixed(1)} Lakhs
                </span>
              </div>
              <input 
                type="range" 
                name="budget" 
                min="30000" 
                max="6000000" 
                step="50000" 
                value={criteria.budget} 
                onChange={handleInputChange}
                style={{ width: '100%', accentColor: 'hsl(var(--primary-cyan))' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px', fontWeight: 500 }}>Preferred Country</label>
              <select name="preferredCountry" value={criteria.preferredCountry} onChange={handleInputChange} className="form-select" style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}>
                <option value="Any">Global (Any Country)</option>
                <option value="India">India</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: 'hsl(var(--bg-gray))', padding: '12px', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.03)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'hsl(var(--text-primary))', cursor: 'pointer' }}>
                <input type="checkbox" name="placementPriority" checked={criteria.placementPriority} onChange={handleInputChange} style={{ accentColor: 'hsl(var(--primary-cyan))' }} />
                Prioritize High Packages & ROI
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'hsl(var(--text-primary))', cursor: 'pointer' }}>
                <input type="checkbox" name="scholarshipRequirement" checked={criteria.scholarshipRequirement} onChange={handleInputChange} style={{ accentColor: 'hsl(var(--primary-cyan))' }} />
                Scholarship Availability Key
              </label>
            </div>

            <button type="submit" className="gradient-btn" style={{ padding: '12px', width: '100%', marginTop: '10px' }}>
              <Compass size={16} /> Compute AI Matching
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
                borderTopColor: 'hsl(var(--primary-cyan))',
                borderRadius: '50%',
                animation: 'spin-slow 2s linear infinite'
              }} />
              <div style={{ fontSize: '15px', color: 'hsl(var(--text-muted))', fontFamily: 'var(--font-display)', fontWeight: 500 }} className="animate-pulse-slow">
                {loadingStep}
              </div>
            </div>
          ) : results.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {results.map((res, index) => (
                <div key={index} className="glass-panel-purple" style={{ padding: '24px', position: 'relative', overflow: 'hidden', background: 'white', border: '1px solid rgba(124, 58, 237, 0.12)' }}>
                  
                  <div style={{
                    position: 'absolute',
                    top: '-40px',
                    right: '-40px',
                    width: '180px',
                    height: '180px',
                    background: `radial-gradient(circle, ${index === 0 ? 'rgba(59, 130, 246, 0.08)' : 'rgba(124, 58, 237, 0.08)'} 0%, transparent 70%)`,
                    pointerEvents: 'none'
                  }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <h4 style={{ fontSize: '18.5px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', fontWeight: 800 }}>
                          {res.college.name}
                        </h4>
                        <span style={{ fontSize: '10px' }} className={res.college.type === 'Government' ? 'badge badge-cyan' : 'badge badge-purple'}>
                          {res.college.type}
                        </span>
                      </div>
                      <p style={{ color: 'hsl(var(--text-muted))', fontSize: '12px' }}>
                        {res.college.location} • National Rank #{res.college.nationalRanking} {res.college.globalRanking ? `• Global Rank #${res.college.globalRanking}` : ''}
                      </p>
                    </div>

                    {/* Match Indicator */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'hsl(var(--bg-gray))', padding: '6px 14px', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.03)' }}>
                      <div style={{ position: 'relative', width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg style={{ transform: 'rotate(-90deg)', width: '42px', height: '42px' }}>
                          <circle cx="21" cy="21" r="18" fill="none" stroke="rgba(0,0,0,0.05)" strokeWidth="3" />
                          <circle 
                            cx="21" 
                            cy="21" 
                            r="18" 
                            fill="none" 
                            stroke={res.matchPercentage > 85 ? '#10b981' : 'hsl(var(--secondary-purple))'} 
                            strokeWidth="3" 
                            strokeDasharray={2 * Math.PI * 18}
                            strokeDashoffset={2 * Math.PI * 18 * (1 - res.matchPercentage / 100)}
                          />
                        </svg>
                        <span style={{ position: 'absolute', fontSize: '11px', fontWeight: 700, color: 'hsl(var(--text-primary))' }}>{res.matchPercentage}%</span>
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <span style={{ display: 'block', fontSize: '9px', textTransform: 'uppercase', color: 'hsl(var(--text-muted))', letterSpacing: '0.05em' }}>AI Recommendation</span>
                        <span style={{ fontSize: '12.5px', color: 'hsl(var(--text-primary))', fontWeight: 700 }}>Match Compatibility</span>
                      </div>
                    </div>
                  </div>

                  {/* Why recommended */}
                  <div style={{
                    background: 'hsl(var(--bg-gray))',
                    border: '1px solid rgba(0,0,0,0.03)',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    fontSize: '12.5px',
                    color: 'hsl(var(--text-primary))',
                    marginBottom: '16px',
                    lineHeight: '1.6'
                  }}>
                    <strong>Reasoning:</strong> {res.whyRecommended}
                  </div>

                  {/* High Value Metrics */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                    gap: '12px',
                    marginBottom: '20px'
                  }}>
                    <div style={{ background: 'hsl(var(--bg-gray))', padding: '10px', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.03)' }}>
                      <span style={{ display: 'block', fontSize: '10px', color: 'hsl(var(--text-muted))', marginBottom: '2px' }}>Expected Salary</span>
                      <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Briefcase size={12} /> {res.expectedSalary}
                      </span>
                    </div>

                    <div style={{ background: 'hsl(var(--bg-gray))', padding: '10px', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.03)' }}>
                      <span style={{ display: 'block', fontSize: '10px', color: 'hsl(var(--text-muted))', marginBottom: '2px' }}>Tuition Fees</span>
                      <span style={{ fontSize: '13.5px', fontWeight: 700, color: 'hsl(var(--text-primary))', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <IndianRupee size={12} /> {res.college.feesStr}
                      </span>
                    </div>

                    <div style={{ background: 'hsl(var(--bg-gray))', padding: '10px', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.03)' }}>
                      <span style={{ display: 'block', fontSize: '10px', color: 'hsl(var(--text-muted))', marginBottom: '2px' }}>Admission Difficulty</span>
                      <span style={{ 
                        fontSize: '13.5px', 
                        fontWeight: 700, 
                        color: res.admissionDifficulty === 'Extreme' ? '#ef4444' : res.admissionDifficulty === 'High' ? '#f59e0b' : '#10b981',
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '4px' 
                      }}>
                        <ShieldAlert size={12} /> {res.admissionDifficulty}
                      </span>
                    </div>
                  </div>

                  {/* Pros & Cons Columns */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '20px',
                    marginBottom: '20px',
                    fontSize: '12px'
                  }}>
                    <div>
                      <h5 style={{ color: 'hsl(var(--text-primary))', fontSize: '12.5px', fontWeight: 700, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <CheckCircle size={14} color="#10b981" /> Highlights
                      </h5>
                      <ul style={{ listStyle: 'none', paddingLeft: 0, display: 'flex', flexDirection: 'column', gap: '6px', color: 'hsl(var(--text-muted))' }}>
                        {res.pros.map((pro, pIdx) => (
                          <li key={pIdx}>• {pro}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h5 style={{ color: 'hsl(var(--text-primary))', fontSize: '12.5px', fontWeight: 700, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <AlertTriangle size={14} color="#fbbf24" /> Considerations
                      </h5>
                      <ul style={{ listStyle: 'none', paddingLeft: 0, display: 'flex', flexDirection: 'column', gap: '6px', color: 'hsl(var(--text-muted))' }}>
                        {res.cons.map((con, cIdx) => (
                          <li key={cIdx}>• {con}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Placement insights */}
                  <div style={{ borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', maxWidth: '400px' }}>
                      <strong>Placement Insights:</strong> {res.placementInsights}
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        onClick={() => onSelectCollege(res.college)}
                        className="outline-btn"
                        style={{ padding: '6px 12px', fontSize: '11px', background: 'white' }}
                      >
                        <Navigation size={12} /> Load Digital Twin
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel" style={{ height: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', background: 'white' }}>
              <Compass size={48} color="rgba(0,0,0,0.1)" />
              <p style={{ color: 'hsl(var(--text-muted))', fontSize: '13.5px' }}>
                Fill in your preferences on the left and click "Compute AI Matching" to start discovery.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
