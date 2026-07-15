"use client";
import React, { useState, useEffect } from 'react';
import useSWR, { mutate } from 'swr';
import { MessageSquare, ThumbsUp, Sparkles, Send, GraduationCap, PlusCircle, HelpCircle } from 'lucide-react';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function CommunityPage() {
  const { data: questions, error, isLoading } = useSWR('/api/questions', fetcher);
  const [colleges, setColleges] = useState<any[]>([]);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [selectedCollege, setSelectedCollege] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Load college selectors
  useEffect(() => {
    fetch('/api/colleges?limit=30')
      .then(res => res.json())
      .then(data => setColleges(data.colleges || []))
      .catch(err => console.error(err));
  }, []);

  const handlePostQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          body,
          collegeId: selectedCollege || null
        })
      });

      if (res.ok) {
        setTitle('');
        setBody('');
        setSelectedCollege('');
        setShowForm(false);
        // Refresh listings cache
        mutate('/api/questions');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '28px', color: '#ffffff', minHeight: '80vh' }}>
      
      {/* Left panel: Discussions Thread */}
      <main style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Header bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0e1420', padding: '16px 20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={16} color="#8b5cf6" /> Discussion Board
            </h1>
            <p style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.4)', marginTop: '3px' }}>Ask admissions queries and view answered threads.</p>
          </div>
          <button 
            onClick={() => setShowForm(!showForm)} 
            className="gradient-btn"
            style={{ padding: '8px 16px', fontSize: '11.5px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <PlusCircle size={13} /> Ask Question
          </button>
        </div>

        {/* Post Question Form */}
        {showForm && (
          <form onSubmit={handlePostQuestion} style={{ background: '#0e1420', border: '1px solid rgba(139,92,246,0.3)', borderRadius: '20px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#a855f7' }}>Start a New Thread</h3>
            
            <div>
              <label style={labelStyle}>Question Title</label>
              <input 
                type="text"
                placeholder="e.g. What is the average package for CSE at IIT Bombay?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={inputStyle}
                required
              />
            </div>

            <div>
              <label style={labelStyle}>Elaborate Details</label>
              <textarea 
                placeholder="Provide details about your query here..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                style={textareaStyle}
                rows={4}
                required
              />
            </div>

            <div>
              <label style={labelStyle}>Link to College (Optional)</label>
              <select value={selectedCollege} onChange={(e) => setSelectedCollege(e.target.value)} style={selectStyle}>
                <option value="">General Discussion (No College Link)</option>
                {colleges.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px' }}>
              <button type="button" onClick={() => setShowForm(false)} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '8px 16px', fontSize: '11px', color: '#fff', cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className="gradient-btn" style={{ padding: '8px 16px', fontSize: '11px', fontWeight: 700 }}>
                {isSubmitting ? 'Posting...' : 'Publish Thread'}
              </button>
            </div>
          </form>
        )}

        {/* Loading Spinner */}
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
            <div style={{ width: '36px', height: '36px', border: '3px solid rgba(255,255,255,0.06)', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
          </div>
        ) : (
          /* Question Lists */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {questions.map((q: any) => (
              <div 
                key={q.id}
                style={{
                  background: '#0e1420',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '20px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3 style={{ fontSize: '14.5px', fontWeight: 700 }}>{q.title}</h3>
                    <span style={{ fontSize: '9px', background: 'rgba(255,255,255,0.06)', padding: '3px 8px', borderRadius: '8px', color: 'rgba(255,255,255,0.5)' }}>
                      {q.college?.name ? q.college.name.slice(0, 15) + '...' : 'General'}
                    </span>
                  </div>
                  <p style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.6)', marginTop: '6px', lineHeight: 1.5 }}>{q.body}</p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                  <span style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.4)' }}>
                    Asked by <strong>{q.user?.name || 'Anonymous'}</strong>
                  </span>
                  
                  <span style={{ fontSize: '11px', color: '#8b5cf6', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MessageSquare size={12} /> {q.answers?.length || 0} Replies
                  </span>
                </div>

                {/* Render Answers thread */}
                {q.answers && q.answers.length > 0 && (
                  <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                    {q.answers.map((ans: any) => {
                      const isAi = ans.body.startsWith('🤖');
                      return (
                        <div key={ans.id} style={{ fontSize: '12px', lineHeight: '1.45', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', marginBottom: '4px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <strong style={{ color: isAi ? '#c084fc' : '#ffffff', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              {isAi && <Sparkles size={10} />} {ans.user?.name || (isAi ? 'AI Admission Agent' : 'Student Responder')}
                            </strong>
                            {isAi && (
                              <span style={{ background: 'rgba(192, 132, 252, 0.12)', color: '#c084fc', fontSize: '8px', fontWeight: 800, padding: '1px 6px', borderRadius: '8px' }}>
                                AI-GENERATED
                              </span>
                            )}
                          </div>
                          <p style={{ color: 'rgba(255,255,255,0.75)' }}>{ans.body}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Right panel: Community stats */}
      <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ background: '#0e1420', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '24px', padding: '20px' }}>
          <h3 style={{ fontSize: '13.5px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}>
            <Sparkles size={14} color="#c084fc" /> AI Auto-Answers
          </h3>
          <p style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>
            Our community uses RAG-driven AI to auto-answer queries relating to fee range structures, placment packages, and ratings immediately. Look for the purple badge in the replies thread!
          </p>
        </div>
      </aside>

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

const textareaStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '10px',
  padding: '8px 12px',
  color: '#ffffff',
  fontSize: '12px',
  outline: 'none',
  resize: 'none'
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
