"use client";
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Sparkles, AlertCircle, ArrowRight, User } from 'lucide-react';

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
  const [sessionId] = useState(() => `session-${Math.random().toString(36).substring(2, 11)}`);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;
    setError('');
    setInput('');
    setLoading(true);

    console.log('[ChatPage] Sending message:', textToSend);

    // 1. Immediately append user message to state
    const newMsgs: Message[] = [...messages, { role: 'user', message: textToSend }];
    setMessages(newMsgs);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend, sessionId })
      });
      const data = await res.json();
      console.log('[ChatPage] API response status:', res.status, data);

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch AI reply');
      }

      setMessages([...newMsgs, { role: 'model', message: data.reply || 'CampusVerse AI is unable to provide a response right now.' }]);
    } catch (err: any) {
      console.error('[ChatPage] Error during fetch:', err);
      setError('Unable to contact AI Agent. Please try again.');
      setMessages([...newMsgs, { role: 'model', message: 'Unable to contact AI Agent. Please try again.' }]);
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
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr 300px',
      gap: '24px',
      height: '100%'
    }}>
      
      {/* Left Col: Main Chat Panel */}
      <main style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '16px',
        overflow: 'hidden',
        minHeight: 0
      }}>
        
        {/* Chat header */}
        <div style={{
          padding: '14px 20px',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: '#f8fafc',
          flexShrink: 0
        }}>
          <Sparkles size={18} color="#2563eb" className="animate-pulse" />
          <div>
            <h2 style={{ fontSize: '15px', fontWeight: 800, color: '#111827', margin: 0 }}>AI Admissions Counselor</h2>
            <span style={{ fontSize: '11px', color: '#6b7280' }}>CampusVerse High-Fidelity Discovery Agent</span>
          </div>
        </div>

        {/* Message Thread */}
        <div style={{
          flex: 1,
          padding: '20px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          background: '#ffffff',
          minHeight: 0
        }}>
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div 
                key={idx} 
                style={{
                  display: 'flex',
                  gap: '10px',
                  alignSelf: isUser ? 'flex-end' : 'flex-start',
                  flexDirection: isUser ? 'row-reverse' : 'row',
                  maxWidth: '80%'
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: isUser ? '#2563eb' : '#f1f5f9',
                  border: isUser ? 'none' : '1px solid #e5e7eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {isUser ? <User size={16} color="#ffffff" /> : <Bot size={16} color="#2563eb" />}
                </div>

                <div style={{
                  background: isUser ? '#2563eb' : '#f8fafc',
                  border: isUser ? 'none' : '1px solid #e5e7eb',
                  borderRadius: isUser ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                  padding: '12px 16px',
                  fontSize: '13.5px',
                  lineHeight: 1.5,
                  color: isUser ? '#ffffff' : '#111827'
                }}>
                  <p style={{ whiteSpace: 'pre-wrap', margin: 0, color: isUser ? '#ffffff' : '#111827' }}>{msg.message}</p>
                </div>
              </div>
            );
          })}

          {loading && (
            <div style={{ display: 'flex', gap: '10px', alignSelf: 'flex-start', alignItems: 'center' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={16} color="#2563eb" />
              </div>
              <div style={{
                padding: '10px 16px',
                background: '#f8fafc',
                border: '1px solid #e5e7eb',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#111827',
                fontSize: '13px',
                fontWeight: 500
              }}>
                <span>CampusVerse AI is thinking</span>
                <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                  <span style={{ width: '5px', height: '5px', background: '#2563eb', borderRadius: '50%', animation: 'bounce 1s infinite alternate' }} />
                  <span style={{ width: '5px', height: '5px', background: '#2563eb', borderRadius: '50%', animation: 'bounce 1s infinite alternate 0.2s' }} />
                  <span style={{ width: '5px', height: '5px', background: '#2563eb', borderRadius: '50%', animation: 'bounce 1s infinite alternate 0.4s' }} />
                </div>
              </div>
            </div>
          )}

          {error && (
            <div style={{
              display: 'flex',
              gap: '8px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              padding: '10px 14px',
              borderRadius: '12px',
              color: '#dc2626',
              fontSize: '12px',
              maxWidth: '80%',
              alignSelf: 'center'
            }}>
              <AlertCircle size={15} style={{ marginTop: '2px' }} />
              <span>{error}</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input panel Form */}
        <form onSubmit={handleFormSubmit} style={{
          borderTop: '1px solid #e5e7eb',
          padding: '14px 20px',
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          background: '#ffffff',
          flexShrink: 0
        }}>
          <input 
            type="text"
            placeholder="Type your admissions query here..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            style={{
              flex: 1,
              background: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '10px 14px',
              fontSize: '13.5px',
              color: '#111827',
              outline: 'none'
            }}
          />
          <button 
            type="submit" 
            disabled={loading || !input.trim()}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              background: (loading || !input.trim()) ? '#94a3b8' : '#2563eb',
              color: '#ffffff',
              border: 'none',
              fontWeight: 600,
              fontSize: '13.5px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: (loading || !input.trim()) ? 'not-allowed' : 'pointer',
              flexShrink: 0
            }}
          >
            Send <Send size={14} color="#ffffff" />
          </button>
        </form>

      </main>

      {/* Right Col: Quick Prompts sidebar */}
      <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
        <div style={{
          background: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '16px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px'
        }}>
          <h3 style={{ fontSize: '12px', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', margin: 0 }}>Quick Inquiries</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p)}
                disabled={loading}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e5e7eb',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  textAlign: 'left',
                  fontSize: '12px',
                  color: '#1e293b',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontWeight: 500
                }}
              >
                <span>{p}</span>
                <ArrowRight size={12} color="#2563eb" />
              </button>
            ))}
          </div>
        </div>

        <div style={{
          background: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '16px',
          padding: '16px',
          display: 'flex',
          gap: '10px'
        }}>
          <AlertCircle size={15} color="#2563eb" style={{ flexShrink: 0, marginTop: '2px' }} />
          <p style={{ fontSize: '11px', color: '#475569', lineHeight: 1.45, margin: 0 }}>
            Daily limits enforce a max limit of <strong>30 queries</strong> per account to keep server operations cost-effective.
          </p>
        </div>
      </aside>

    </div>
  );
}
