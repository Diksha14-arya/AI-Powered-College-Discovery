"use client";
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'model';
  message: string;
}

export const AskKollegiaAI: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', message: "Hi! Ask me anything about programs, placement salaries, or cutoff ranks." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => `session-widget-${Math.random().toString(36).substring(2, 11)}`);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput('');
    setLoading(true);

    const updated: ChatMessage[] = [...messages, { role: 'user', message: userText }];
    setMessages(updated);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, sessionId })
      });
      const data = await res.json();

      if (res.ok) {
        setMessages([...updated, { role: 'model', message: data.reply || 'CampusVerse AI is unable to provide a response right now.' }]);
      } else {
        throw new Error(data.error || 'Failed to connect');
      }
    } catch (err) {
      console.error('[AskKollegiaAI] Error:', err);
      setMessages([...updated, { role: 'model', message: "Unable to contact AI Agent. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '52px',
          height: '52px',
          borderRadius: '50%',
          background: '#2563eb',
          color: '#ffffff',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(37,99,235,0.35)',
          zIndex: 9999,
          transition: 'transform 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.06)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        <MessageSquare size={22} color="#ffffff" />
      </button>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      width: '340px',
      height: '440px',
      background: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '16px',
      boxShadow: '0 12px 36px rgba(0,0,0,0.15)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      zIndex: 9999
    }}>
      {/* Header */}
      <div style={{ padding: '12px 16px', background: '#2563eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={16} color="#ffffff" className="animate-pulse" />
          <strong style={{ fontSize: '13px', color: '#ffffff', fontWeight: 700 }}>CampusVerse AI Counselor</strong>
        </div>
        <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <X size={18} />
        </button>
      </div>

      {/* Message Feed */}
      <div style={{ flex: 1, padding: '14px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', background: '#ffffff' }}>
        {messages.map((m, idx) => {
          const isUser = m.role === 'user';
          return (
            <div 
              key={idx} 
              style={{
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                background: isUser ? '#2563eb' : '#f8fafc',
                border: isUser ? 'none' : '1px solid #e5e7eb',
                padding: '10px 14px',
                borderRadius: isUser ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                fontSize: '12.5px',
                lineHeight: 1.45,
                color: isUser ? '#ffffff' : '#111827',
                maxWidth: '85%'
              }}
            >
              <p style={{ margin: 0, color: isUser ? '#ffffff' : '#111827' }}>{m.message}</p>
            </div>
          );
        })}

        {loading && (
          <div style={{
            alignSelf: 'flex-start',
            background: '#f8fafc',
            border: '1px solid #e5e7eb',
            padding: '8px 12px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: '#111827',
            fontSize: '12px',
            fontWeight: 500
          }}>
            <span>CampusVerse AI is thinking</span>
            <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
              <span style={{ width: '4px', height: '4px', background: '#2563eb', borderRadius: '50%', animation: 'bounce 1s infinite alternate' }} />
              <span style={{ width: '4px', height: '4px', background: '#2563eb', borderRadius: '50%', animation: 'bounce 1s infinite alternate 0.2s' }} />
              <span style={{ width: '4px', height: '4px', background: '#2563eb', borderRadius: '50%', animation: 'bounce 1s infinite alternate 0.4s' }} />
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input row */}
      <form onSubmit={handleSend} style={{ padding: '10px 14px', borderTop: '1px solid #e5e7eb', display: 'flex', gap: '8px', alignItems: 'center', background: '#ffffff' }}>
        <input 
          type="text"
          placeholder="Ask AI Counselor..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          style={{
            flex: 1,
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '8px 12px',
            fontSize: '12px',
            color: '#111827',
            outline: 'none'
          }}
        />
        <button 
          type="submit" 
          disabled={loading || !input.trim()}
          style={{
            background: (loading || !input.trim()) ? '#94a3b8' : '#2563eb',
            border: 'none',
            borderRadius: '8px',
            width: '32px',
            height: '32px',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: (loading || !input.trim()) ? 'not-allowed' : 'pointer',
            flexShrink: 0
          }}
        >
          <Send size={13} color="#ffffff" />
        </button>
      </form>
    </div>
  );
};
