"use client";
import React, { useState } from 'react';
import { Briefcase, FileText, Cpu } from 'lucide-react';

export const CareerCenter: React.FC = () => {
  const [activeSub, setActiveSub] = useState<'ats' | 'roadmap' | 'interview'>('ats');
  const [resumeText, setResumeText] = useState('');
  const [atsScore, setAtsScore] = useState<number | null>(null);
  const [atsTips, setAtsTips] = useState<string[]>([]);

  const handleRunAts = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText.trim()) return;

    let score = 55;
    const tips = [
      'Incorporate more quantitative metrics (e.g. "Optimized DB query times by 25%").',
      'Add key technologies like Kubernetes, PyTorch, Docker, or GraphQL to your skill sections.',
      'Ensure clear heading structures: "Experience", "Skills", "Education" for parser scanners.'
    ];

    if (resumeText.toLowerCase().includes('leader') || resumeText.toLowerCase().includes('manage')) score += 10;
    if (resumeText.toLowerCase().includes('python') || resumeText.toLowerCase().includes('javascript')) score += 15;
    if (resumeText.toLowerCase().includes('%') || resumeText.toLowerCase().includes('optimized')) score += 10;

    setAtsScore(Math.min(98, score));
    setAtsTips(tips.slice(0, score > 75 ? 1 : 3));
  };

  const roadmaps = {
    'Software Engineer SDE': ['Data Structures & Algorithms', 'System Design (HLD/LLD)', 'Database Sharding & Caching (Redis)', 'CI/CD Pipelines & Dockerization', 'Senior Staff SDE Architecture'],
    'Machine Learning Engineer': ['Linear Algebra & Multivariate Calculus', 'Pandas & Scikit-Learn Regression', 'Deep Neural Networks (CNNs/RNNs)', 'Transformer Architectures & NLP Fine-Tuning', 'MLOps & distributed training (Kubeflow)'],
    'Quantitative Finance Researcher': ['Stochastic Calculus & Time-Series Models', 'C++ Low-Latency Systems', 'Options Pricing Algorithms (Black-Scholes)', 'Monte Carlo Simulations & risk margins']
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2 className="gradient-text" style={{ fontSize: '30px', fontFamily: 'var(--font-display)', marginBottom: '10px', fontWeight: 800 }}>
          AI Career & Placement Center
        </h2>
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
          Prepare for tier-1 recruitment drives with ATS resume checkers, career roadmap timelines, and coding interview guides.
        </p>
      </div>

      {/* Selector Sub Navigation Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '12px', marginBottom: '24px' }}>
        <button onClick={() => setActiveSub('ats')} className={`tab-btn ${activeSub === 'ats' ? 'active' : ''}`} style={{ flex: 1, padding: '10px' }}>
          ATS Resume Checker
        </button>
        <button onClick={() => setActiveSub('roadmap')} className={`tab-btn ${activeSub === 'roadmap' ? 'active' : ''}`} style={{ flex: 1, padding: '10px' }}>
          SDE & ML Roadmaps
        </button>
        <button onClick={() => setActiveSub('interview')} className={`tab-btn ${activeSub === 'interview' ? 'active' : ''}`} style={{ flex: 1, padding: '10px' }}>
          Mock Coding Interviews
        </button>
      </div>

      {/* 1. ATS Resume Checker */}
      {activeSub === 'ats' && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 340px',
          gap: '24px',
          alignItems: 'start'
        }}>
          <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
            <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
              <FileText size={16} color="hsl(var(--primary-cyan))" /> Paste Resume Content
            </h4>
            <form onSubmit={handleRunAts} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <textarea 
                value={resumeText} 
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your experience profiles, descriptions, tech skills from your CV..." 
                className="form-input"
                rows={10}
                style={{ resize: 'none', background: 'hsl(var(--bg-gray))', border: 'none' }}
                required
              />
              <button type="submit" className="gradient-btn" style={{ width: '100%', padding: '12px' }}>
                Analyze Resume Score
              </button>
            </form>
          </div>

          <div>
            {atsScore !== null ? (
              <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid hsl(var(--primary-cyan))', background: 'white' }}>
                <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>ATS Score Summary</span>
                
                <h3 style={{ fontSize: '32px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', margin: '6px 0', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
                  {atsScore}%
                  <span className={`badge ${atsScore >= 75 ? 'badge-cyan' : 'badge-purple'}`} style={{ fontSize: '10px' }}>
                    {atsScore >= 75 ? 'Strong Match' : 'Needs Optimization'}
                  </span>
                </h3>

                <h5 style={{ color: 'hsl(var(--text-primary))', fontSize: '13px', marginTop: '16px', marginBottom: '8px', fontWeight: 700 }}>Optimization Suggestions:</h5>
                <ul style={{ paddingLeft: '16px', fontSize: '12px', color: 'hsl(var(--text-muted))', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {atsTips.map((tip, idx) => (
                    <li key={idx} style={{ listStyleType: 'decimal' }}>{tip}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', color: 'hsl(var(--text-muted))', fontSize: '12.5px', background: 'white' }}>
                Enter your CV contents on the left and run analysis to preview parser compatibility and keyword optimization guides.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. SDE & ML Roadmaps */}
      {activeSub === 'roadmap' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {Object.entries(roadmaps).map(([title, steps], idx) => (
            <div key={idx} className="glass-panel" style={{ padding: '20px', background: 'white' }}>
              <h4 style={{ fontSize: '16px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                <Cpu size={16} color="hsl(var(--primary-cyan))" /> {title} Pathway
              </h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative' }}>
                {steps.map((step, sIdx) => (
                  <div key={sIdx} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'linear-gradient(135deg, hsl(var(--primary-cyan)) 0%, hsl(var(--secondary-purple)) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '11px', fontWeight: 700 }}>
                      {sIdx + 1}
                    </div>
                    <span style={{ fontSize: '13.5px', color: 'hsl(var(--text-primary))' }}>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. Mock Interview guide */}
      {activeSub === 'interview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
            <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '8px', fontWeight: 700 }}>
              Algorithm Round Question: LRU Cache Implementation
            </h4>
            <p style={{ fontSize: '12.5px', color: 'hsl(var(--text-muted))', lineHeight: '1.5', marginBottom: '14px' }}>
              Design and implement a data structure for Least Recently Used (LRU) Cache. It should support the get and put operations in O(1) time complexity.
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span className="badge badge-cyan" style={{ fontSize: '9px' }}>Medium Difficulty</span>
              <span className="badge badge-purple" style={{ fontSize: '9px' }}>Data Structures</span>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
            <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '8px', fontWeight: 700 }}>
              Machine Learning Round: Bias-Variance Tradeoff
            </h4>
            <p style={{ fontSize: '12.5px', color: 'hsl(var(--text-muted))', lineHeight: '1.5', marginBottom: '14px' }}>
              Explain the difference between bias and variance in ML models. How does increasing model capacity affect both components? Suggest normalization and regularization algorithms to fix high variance.
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span className="badge badge-cyan" style={{ fontSize: '9px' }}>System Design</span>
              <span className="badge badge-purple" style={{ fontSize: '9px' }}>ML Fundamentals</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
