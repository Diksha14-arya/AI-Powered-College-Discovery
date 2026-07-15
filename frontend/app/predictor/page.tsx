"use client";
import React, { useState } from 'react';
import { Sparkles, Star, Award, ShieldAlert, GraduationCap, ChevronRight, HelpCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PredictorPage() {
  const router = useRouter();
  const [examName, setExamName] = useState('JEE Main');
  const [rank, setRank] = useState('');
  const [category, setCategory] = useState('General');
  const [results, setResults] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rank) return;
    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch('/api/predictor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examName, rank, category })
      });
      const data = await res.json();
      setResults(data.results || []);
      setRecommendations(data.recommendations || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '28px', color: '#ffffff', minHeight: '80vh' }}>
      
      {/* Left panel: Rank Form */}
      <aside style={{
        background: '#0e1420',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '24px',
        padding: '24px',
        height: 'fit-content'
      }}>
        <h2 style={{ fontSize: '15px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <Sparkles size={16} color="#c084fc" /> Admission Predictor
        </h2>

        <form onSubmit={handlePredict} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <label style={labelStyle}>Select Entrance Exam</label>
            <select value={examName} onChange={(e) => setExamName(e.target.value)} style={selectStyle}>
              <option value="JEE Main">JEE Main (Engineering)</option>
              <option value="NEET">NEET (Medical)</option>
              <option value="CAT">CAT (Management)</option>
              <option value="GATE">GATE (Post-Grad)</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>Seat Allocation Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={selectStyle}>
              <option value="General">General / Open</option>
              <option value="OBC">OBC-NCL</option>
              <option value="SC">Scheduled Caste (SC)</option>
              <option value="ST">Scheduled Tribe (ST)</option>
              <option value="EWS">Economically Weaker Section</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>Your Rank / Merit Position</label>
            <input 
              type="number"
              placeholder="e.g. 5000"
              value={rank}
              onChange={(e) => setRank(e.target.value)}
              style={inputStyle}
              required
              min="1"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="gradient-btn"
            style={{ width: '100%', padding: '10px', fontSize: '12px', fontWeight: 700, marginTop: '8px' }}
          >
            {loading ? 'Analyzing Cutoffs...' : 'Calculate Probabilities'}
          </button>
        </form>

        <div style={{ marginTop: '24px', padding: '12px', background: 'rgba(239, 68, 68, 0.06)', border: '1px solid rgba(239, 68, 68, 0.15)', borderRadius: '12px', display: 'flex', gap: '10px' }}>
          <ShieldAlert size={16} color="#ef4444" style={{ flexShrink: 0, marginTop: '2px' }} />
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.45 }}>
            <strong>Disclaimer:</strong> Predictions are simulated based on historical cutoff closing patterns. Actual results may differ dynamically based on official seat counts and choices.
          </p>
        </div>
      </aside>

      {/* Right panel: Results Output */}
      <main style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* State 1: Awaiting Input */}
        {!searched && !loading && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '340px', background: '#0e1420', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.06)', padding: '40px' }}>
            <GraduationCap size={44} color="rgba(255,255,255,0.15)" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Ready to Predict Your College Path</h3>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginTop: '6px', textAlign: 'center', maxWidth: '360px' }}>
              Fill in your entrance exam rank and quota category on the left to review likely seat choices.
            </p>
          </div>
        )}

        {/* State 2: Loading Analysis */}
        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '340px', gap: '12px' }}>
            <div style={{ width: '36px', height: '36px', border: '3px solid rgba(255,255,255,0.06)', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
            <span style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.04em' }}>ANALYZING MATCHING HISTORICAL RANKS...</span>
          </div>
        )}

        {/* State 3: Show results list */}
        {!loading && searched && (
          <>
            <div style={{ background: '#0e1420', padding: '16px 20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <h3 style={{ fontSize: '14.5px', fontWeight: 700 }}>
                Matched Seats for Rank <span style={{ color: '#8b5cf6' }}>{rank}</span> ({examName} - {category})
              </h3>
            </div>

            {results.length === 0 ? (
              /* If no exact match, show suggestions fallback */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ padding: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)', fontSize: '12.5px', color: 'rgba(255,255,255,0.5)' }}>
                  No exact matched closing ranks found for your rank. Here are recommended institutions based on general admission ratings:
                </div>
                {recommendations.map((rec, idx) => (
                  <div key={idx} style={cardStyle}>
                    <img src={rec.college.imageUrl} alt={rec.college.name} style={imgStyle} />
                    <div style={{ flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h4 style={{ fontSize: '14px', fontWeight: 700 }}>{rec.college.name}</h4>
                          <span style={{ background: 'rgba(139,92,246,0.12)', color: '#a855f7', fontSize: '9px', fontWeight: 800, padding: '3px 8px', borderRadius: '12px' }}>
                            AI SUGGESTED
                          </span>
                        </div>
                        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', display: 'block', marginTop: '4px' }}>
                          {rec.college.city}, {rec.college.state}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                        <span style={{ fontSize: '11.5px', color: '#3b82f6' }}>
                          Fees: ₹{(rec.college.feesMin/100000).toFixed(1)}L - ₹{(rec.college.feesMax/100000).toFixed(1)}L
                        </span>
                        <button onClick={() => router.push(`/college/${rec.college.slug}`)} style={btnStyle}>
                          View College <ChevronRight size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Render Probability Results list */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {results.map((res, idx) => {
                  const statusColors = {
                    Likely: { bg: 'rgba(16,185,129,0.12)', text: '#10b981', label: 'High Match Rate (Likely)' },
                    Moderate: { bg: 'rgba(59,130,246,0.12)', text: '#3b82f6', label: 'Moderate Probability' },
                    Tough: { bg: 'rgba(239,68,68,0.12)', text: '#ef4444', label: 'Low Probability (Tough)' }
                  }[res.status as 'Likely' | 'Moderate' | 'Tough'];

                  return (
                    <div key={idx} style={cardStyle}>
                      <img src={res.college.imageUrl} alt={res.college.name} style={imgStyle} />
                      <div style={{ flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                            <h4 style={{ fontSize: '14px', fontWeight: 700 }}>{res.college.name}</h4>
                            <span style={{ background: statusColors.bg, color: statusColors.text, fontSize: '9px', fontWeight: 800, padding: '3px 8px', borderRadius: '12px', whiteSpace: 'nowrap' }}>
                              {statusColors.label}
                            </span>
                          </div>
                          <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', display: 'block', marginTop: '4px' }}>
                            {res.college.city}, {res.college.state}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                          <span style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.5)' }}>
                            Historical Closing Rank ({res.year}): <strong style={{ color: '#fff' }}>{res.closingRank}</strong>
                          </span>
                          <button onClick={() => router.push(`/college/${res.college.slug}`)} style={btnStyle}>
                            View College <ChevronRight size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

      </main>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '10.5px',
  fontWeight: 700,
  color: 'rgba(255,255,255,0.4)',
  textTransform: 'uppercase',
  marginBottom: '6px',
  letterSpacing: '0.04em'
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '10px',
  padding: '8px 10px',
  color: '#ffffff',
  fontSize: '12px',
  outline: 'none'
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '10px',
  padding: '8px 12px',
  color: '#ffffff',
  fontSize: '12px',
  outline: 'none'
};

const cardStyle: React.CSSProperties = {
  background: '#0e1420',
  border: '1px solid rgba(255,255,255,0.06)',
  borderRadius: '18px',
  display: 'flex',
  overflow: 'hidden',
  height: '110px'
};

const imgStyle: React.CSSProperties = {
  width: '140px',
  height: '100%',
  objectFit: 'cover',
  flexShrink: 0
};

const btnStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#8b5cf6',
  fontSize: '11px',
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '3px'
};
