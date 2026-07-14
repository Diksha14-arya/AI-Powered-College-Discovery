"use client";
import React, { useState, useEffect } from 'react';
import { Question } from './types';
import { MessageSquare, ThumbsUp, Plus, Tag, ChevronDown, ChevronUp, Send } from 'lucide-react';

interface Answer {
  id: string;
  body: string;
  votes: number;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
}

export const StudentCommunity: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  // Threaded replies states
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loadingAnswers, setLoadingAnswers] = useState(false);
  const [newAnswerText, setNewAnswerText] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, []);

  const fetchQuestions = () => {
    setLoading(true);
    fetch('http://localhost:5000/api/community/questions')
      .then(res => res.json())
      .then(data => {
        setQuestions(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch forum questions:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const parsedTags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
    const token = localStorage.getItem('token');

    // Decode user details from JWT token or fallback
    let authorName = "Guest Student";
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        authorName = payload.email.split('@')[0];
      } catch (err) {
        console.error('Failed to decode token:', err);
      }
    }

    fetch('http://localhost:5000/api/community/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        content,
        author: authorName,
        tags: parsedTags
      })
    })
      .then(res => res.json())
      .then(() => {
        setTitle('');
        setContent('');
        setTagsInput('');
        setShowAddForm(false);
        fetchQuestions(); // Reload list
      })
      .catch(err => console.error('Failed to post question:', err));
  };

  const handleToggleReplies = (questionId: string) => {
    if (expandedQuestionId === questionId) {
      setExpandedQuestionId(null);
      setAnswers([]);
    } else {
      setExpandedQuestionId(questionId);
      fetchAnswers(questionId);
    }
  };

  const fetchAnswers = (questionId: string) => {
    setLoadingAnswers(true);
    fetch(`http://localhost:5000/api/community/questions/${questionId}/answers`)
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        setAnswers(data);
        setLoadingAnswers(false);
      })
      .catch(err => {
        console.error('Failed to load answers:', err);
        setLoadingAnswers(false);
      });
  };

  const handlePostAnswer = (e: React.FormEvent, questionId: string) => {
    e.preventDefault();
    if (!newAnswerText.trim()) return;

    const token = localStorage.getItem('token');
    if (!token) {
      alert('You must be signed in to post a reply.');
      return;
    }

    fetch(`http://localhost:5000/api/community/questions/${questionId}/answers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ body: newAnswerText })
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to post reply');
        return res.json();
      })
      .then(() => {
        setNewAnswerText('');
        fetchAnswers(questionId);
        // Sync replies count in UI list
        setQuestions(prev => prev.map(q => q.id === questionId ? { ...q, answers: (q.answers || 0) + 1 } : q));
      })
      .catch(err => console.error(err));
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      
      {/* Forum Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2 className="gradient-text" style={{ fontSize: '30px', fontFamily: 'var(--font-display)', marginBottom: '4px', fontWeight: 800 }}>
            Student QA Forums & Community
          </h2>
          <p style={{ color: 'hsl(var(--text-muted))', fontSize: '14px' }}>
            Exchange admission advice, resources, notes, and guidance tips with seniors and peers.
          </p>
        </div>
        
        <button 
          onClick={() => {
            if (!isLoggedIn) {
              alert('Please sign in to post questions.');
              return;
            }
            setShowAddForm(!showAddForm);
          }} 
          className="gradient-btn"
          style={{ padding: '8px 16px', fontSize: '12px' }}
        >
          <Plus size={14} /> Post Question
        </button>
      </div>

      {/* Ask Question Form Sheet */}
      {showAddForm && (
        <div className="glass-panel" style={{ padding: '20px', background: 'white', marginBottom: '24px' }}>
          <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '16px', fontWeight: 700 }}>
            Start a New Forum Discussion Thread
          </h4>
          <form onSubmit={handlePostSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '4px', fontWeight: 500 }}>Question Title</label>
              <input 
                type="text" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What is your question? Be specific and clear..." 
                className="form-input"
                style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}
                required
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '4px', fontWeight: 500 }}>Elaborate Content</label>
              <textarea 
                value={content} 
                onChange={(e) => setContent(e.target.value)}
                placeholder="Provide details about your query..." 
                className="form-input"
                rows={4}
                style={{ resize: 'none', background: 'hsl(var(--bg-gray))', border: 'none' }}
                required
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '4px', fontWeight: 500 }}>Tags (Comma-separated)</label>
              <input 
                type="text" 
                value={tagsInput} 
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g. JEE, IIT Bombay, CSE" 
                className="form-input"
                style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
              <button type="button" onClick={() => setShowAddForm(false)} className="outline-btn" style={{ padding: '6px 14px', fontSize: '11px', background: 'white' }}>Cancel</button>
              <button type="submit" className="gradient-btn" style={{ padding: '6px 14px', fontSize: '11px' }}>Submit Post</button>
            </div>
          </form>
        </div>
      )}

      {/* Forums Lists */}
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
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {questions.map((q) => (
              <div key={q.id} className="glass-panel" style={{ padding: '20px', background: 'white' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, hsl(var(--primary-cyan)) 0%, hsl(var(--secondary-purple)) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: 'white' }}>
                      {q.avatar || (q.author ? q.author.substring(0, 2).toUpperCase() : 'ST')}
                    </div>
                    <div>
                      <span style={{ fontSize: '12.5px', color: 'hsl(var(--text-primary))', fontWeight: 600, display: 'block' }}>{q.author}</span>
                      <span style={{ fontSize: '10px', color: 'hsl(var(--text-muted))' }}>{q.role} • Reputation {q.reputation}</span>
                    </div>
                  </div>
                  
                  <span className="badge" style={{ fontSize: '9px' }}>
                    {new Date(q.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h4 style={{ fontSize: '16px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '8px', fontWeight: 700 }}>
                  {q.title}
                </h4>
                
                <p style={{ fontSize: '13px', color: 'hsl(var(--text-primary))', lineHeight: '1.5', marginBottom: '14px' }}>
                  {q.content}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '12px', paddingBottom: '8px' }}>
                  
                  {/* Tag List */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {q.tags.map((tag, tIdx) => (
                      <span key={tIdx} style={{ fontSize: '9px', background: 'hsl(var(--bg-gray))', padding: '2px 8px', borderRadius: '4px', color: 'hsl(var(--text-muted))', display: 'flex', alignItems: 'center', gap: '3px', border: '1px solid rgba(0,0,0,0.03)' }}>
                        <Tag size={8} /> {tag}
                      </span>
                    ))}
                  </div>

                  {/* Actions & expander */}
                  <div style={{ display: 'flex', gap: '14px' }}>
                    <span style={{ fontSize: '11.5px', color: 'hsl(var(--primary-cyan))', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', fontWeight: 500 }}>
                      <ThumbsUp size={12} /> {q.votes} upvotes
                    </span>
                    <span 
                      onClick={() => handleToggleReplies(q.id)}
                      style={{ fontSize: '11.5px', color: 'hsl(var(--secondary-purple))', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', fontWeight: 500 }}
                    >
                      <MessageSquare size={12} /> {expandedQuestionId === q.id ? 'Hide Replies' : `${q.answers || 0} replies`}
                      {expandedQuestionId === q.id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </span>
                  </div>

                </div>

                {/* Expanded replies block */}
                {expandedQuestionId === q.id && (
                  <div style={{ marginTop: '14px', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '14px', background: 'hsl(var(--bg-gray) / 0.3)', padding: '12px', borderRadius: '8px' }}>
                    <h5 style={{ fontSize: '12px', fontWeight: 700, marginBottom: '10px', color: 'hsl(var(--text-primary))' }}>Discussion Thread</h5>
                    
                    {loadingAnswers ? (
                      <div style={{ display: 'flex', justifyContent: 'center', padding: '14px' }}>
                        <div style={{ width: '20px', height: '20px', border: '2px solid rgba(59, 130, 246, 0.1)', borderTopColor: 'hsl(var(--primary-cyan))', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                        {answers.map((ans) => (
                          <div key={ans.id} style={{ background: 'white', padding: '10px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.04)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                              <strong style={{ fontSize: '11.5px', color: 'hsl(var(--text-primary))' }}>{ans.user?.name || ans.user?.email.split('@')[0]}</strong>
                              <span style={{ fontSize: '9px', color: 'hsl(var(--text-muted))' }}>{new Date(ans.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p style={{ fontSize: '12.5px', color: 'hsl(var(--text-primary))', lineHeight: '1.4' }}>{ans.body}</p>
                          </div>
                        ))}
                        {answers.length === 0 && (
                          <p style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', textAlign: 'center', padding: '10px 0' }}>No replies yet. Be the first to answer!</p>
                        )}
                      </div>
                    )}

                    {/* Answer reply input */}
                    {isLoggedIn ? (
                      <form onSubmit={(e) => handlePostAnswer(e, q.id)} style={{ display: 'flex', gap: '8px' }}>
                        <input 
                          type="text" 
                          placeholder="Type your reply here..." 
                          value={newAnswerText}
                          onChange={(e) => setNewAnswerText(e.target.value)}
                          className="form-input"
                          style={{ height: '36px', fontSize: '12px' }}
                          required
                        />
                        <button type="submit" className="gradient-btn" style={{ height: '36px', padding: '0 12px' }}>
                          <Send size={12} />
                        </button>
                      </form>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '8px', background: 'white', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.04)', fontSize: '11.5px', color: 'hsl(var(--text-muted))' }}>
                        Please sign in to join the discussion.
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {questions.length === 0 && (
              <p style={{ textAlign: 'center', color: 'hsl(var(--text-muted))' }}>No forum discussions posted yet.</p>
            )}

          </div>
        )}
      </div>

    </div>
  );
};
