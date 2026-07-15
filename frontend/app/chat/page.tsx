"use client";
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Sparkles, AlertCircle, ArrowRight, User } from 'lucide-react';
import useSWR, { mutate } from 'swr';

interface Message {
  role: 'user' | 'model';
  message: string;
}

export default function ChatPage() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', message: "👋 Hello! I'm your CampusVerse AI Admission Counselor. Ask me about university fees, placement packages, course comparisons, or eligibility ranks." }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sessionId] = useState(() => `session-${Math.random().toString(36).substr(2, 9)}`);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;
    setError('');
    setInput('');
    setLoading(true);

    const newMsgs = [...messages, { role: 'user', message: textToSend } as Message];
    setMessages(newMsgs);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend, sessionId })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch AI reply');
      }

      setMessages([...newMsgs, { role: 'model', message: data.reply }]);
    } catch (err: any) {
      setError(err.message || 'Connection lost. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  const quickPrompts = [
    "What is the average package at IIT Bombay?",
    "Compare VIT and Manipal fees structure.",
    "Which colleges can I get with JEE rank 8000?"
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '28px', color: '#ffffff', height: '78vh' }}>
      
      {/* Left Col: Main Chat Panel */}
      <main style={{ display: 'flex', flexDirection: 'column', background: '#0e1420', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '24px', overflow: 'hidden' }}>
        
        {/* Chat header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Sparkles size={16} color="#c084fc" className="animate-pulse" />
          <div>
            <h2 style={{ fontSize: '14.5px', fontWeight: 800 }}>AI Admissions Counselor</h2>
            <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>Powered by Gemini 1.5 Flash</span>
          </div>
        </div>

        {/* Message Thread */}
        <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {messages.map((msg, idx) => {
            const isBot = msg.role === 'model';
            return (
              <div 
                key={idx} 
                style={{
                  display: 'flex',
                  gap: '12px',
                  alignSelf: isBot ? 'flex-start' : 'flex-end',
                  flexDirection: isBot ? 'row' : 'row-reverse',
                  maxWidth: '75%'
                }}
              >
                <div style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  background: isBot ? 'rgba(139,92,246,0.12)' : 'rgba(255,255,255,0.08)',
                  border: isBot ? '1px solid rgba(139,92,246,0.25)' : '1px solid rgba(255,255,255,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {isBot ? <Bot size={14} color="#a855f7" /> : <User size={14} />}
                </div>

                <div style={{
                  background: isBot ? 'rgba(255,255,255,0.02)' : 'rgba(139,92,246,0.12)',
                  border: isBot ? '1px solid rgba(255,255,255,0.04)' : '1px solid rgba(139,92,246,0.2)',
                  borderRadius: '16px',
                  padding: '12px 16px',
                  fontSize: '12.5px',
                  lineHeight: 1.5,
                  color: 'rgba(255,255,255,0.9)'
                }}>
                  <p style={{ whiteSpace: 'pre-wrap' }}>{msg.message}</p>
                </div>
              </div>
            );
          })}

          {loading && (
            <div style={{ display: 'flex', gap: '12px', alignSelf: 'flex-start' }}>
              <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'rgba(139,92,246,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={14} color="#a855f7" />
              </div>
              <div style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '6px', height: '6px', background: 'rgba(255,255,255,0.4)', borderRadius: '50%', animation: 'bounce 1s infinite' }} />
                <span style={{ width: '6px', height: '6px', background: 'rgba(255,255,255,0.4)', borderRadius: '50%', animation: 'bounce 1s infinite 0.2s' }} />
                <span style={{ width: '6px', height: '6px', background: 'rgba(255,255,255,0.4)', borderRadius: '50%', animation: 'bounce 1s infinite 0.4s' }} />
              </div>
            </div>
          )}

          {error && (
            <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,59,48,0.1)', padding: '10px 14px', borderRadius: '12px', color: '#ff3b30', fontSize: '11.5px', maxWidth: '75%', alignSelf: 'center' }}>
              <AlertCircle size={14} style={{ marginTop: '2px' }} />
              <span>{error}</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input panel Form */}
        <form onSubmit={handleFormSubmit} style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '14px 20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <input 
            type="text"
            placeholder="Type your admissions query here..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            style={{
              flex: 1,
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              padding: '10px 14px',
              fontSize: '12.5px',
              color: '#ffffff',
              outline: 'none'
            }}
          />
          <button 
            type="submit" 
            disabled={loading || !input.trim()}
            className="gradient-btn"
            style={{ padding: '10px 18px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            Send <Send size={12} />
          </button>
        </form>

      </main>

      {/* Right Col: Quick Prompts sidebar */}
      <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ background: '#0e1420', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '24px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Quick Inquiries</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p)}
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  textAlign: 'left',
                  fontSize: '11.5px',
                  color: 'rgba(255,255,255,0.85)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(139,92,246,0.3)'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'}
              >
                <span>{p}</span>
                <ArrowRight size={11} color="#a855f7" />
              </button>
            ))}
          </div>
        </div>

        <div style={{ background: '#0e1420', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '24px', padding: '20px', display: 'flex', gap: '10px' }}>
          <AlertCircle size={14} color="#ef4444" style={{ flexShrink: 0, marginTop: '2px' }} />
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.45 }}>
            Daily limits enforce a max limit of <strong>30 queries</strong> per account to keep server operations cost-effective.
          </p>
        </div>
      </aside>

    </div>
  );
}
