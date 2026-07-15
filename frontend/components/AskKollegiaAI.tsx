"use client";
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, Sparkles, AlertCircle } from 'lucide-react';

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
  const [sessionId] = useState(() => `session-widget-${Math.random().toString(36).substr(2, 9)}`);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input;
    setInput('');
    setLoading(true);

    const updated = [...messages, { role: 'user', message: userText } as ChatMessage];
    setMessages(updated);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, sessionId })
      });
      const data = await res.json();

      if (res.ok) {
        setMessages([...updated, { role: 'model', message: data.reply }]);
      } else {
        throw new Error(data.error || 'Failed to connect');
      }
    } catch (err) {
      setMessages([...updated, { role: 'model', message: "⚠️ Connection error. Please verify your internet connection and try again." }]);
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
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)',
          color: '#ffffff',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 8px 32px rgba(124,58,237,0.3)',
          zIndex: 9999,
          transition: 'transform 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.06)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        <MessageSquare size={20} />
      </button>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      width: '320px',
      height: '420px',
      background: '#0e1420',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: '20px',
      boxShadow: '0 12px 48px rgba(0,0,0,0.5)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      zIndex: 9999
    }}>
      {/* Header */}
      <div style={{ padding: '12px 16px', background: 'linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={14} color="#fde047" className="animate-pulse" />
          <strong style={{ fontSize: '12.5px', color: '#fff' }}>Counselor Agent</strong>
        </div>
        <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}>
          <X size={15} />
        </button>
      </div>

      {/* Message Feed */}
      <div style={{ flex: 1, padding: '14px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {messages.map((m, idx) => {
          const isBot = m.role === 'model';
          return (
            <div 
              key={idx} 
              style={{
                alignSelf: isBot ? 'flex-start' : 'flex-end',
                background: isBot ? 'rgba(255,255,255,0.03)' : 'rgba(124,58,237,0.14)',
                border: isBot ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(124,58,237,0.2)',
                padding: '8px 12px',
                borderRadius: '12px',
                fontSize: '11.5px',
                lineHeight: 1.45,
                color: 'rgba(255,255,255,0.9)',
                maxWidth: '85%'
              }}
            >
              <p style={{ margin: 0 }}>{m.message}</p>
            </div>
          );
        })}
        {loading && (
          <div style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.03)', padding: '8px 12px', borderRadius: '12px', display: 'flex', gap: '4px' }}>
            <span style={{ width: '4px', height: '4px', background: 'rgba(255,255,255,0.4)', borderRadius: '50%', animation: 'bounce 1s infinite' }} />
            <span style={{ width: '4px', height: '4px', background: 'rgba(255,255,255,0.4)', borderRadius: '50%', animation: 'bounce 1s infinite 0.2s' }} />
            <span style={{ width: '4px', height: '4px', background: 'rgba(255,255,255,0.4)', borderRadius: '50%', animation: 'bounce 1s infinite 0.4s' }} />
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input row */}
      <form onSubmit={handleSend} style={{ padding: '10px 14px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input 
          type="text"
          placeholder="Ask AI Counselor..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          style={{
            flex: 1,
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '8px',
            padding: '6px 10px',
            fontSize: '11.5px',
            color: '#fff',
            outline: 'none'
          }}
        />
        <button 
          type="submit" 
          disabled={loading || !input.trim()}
          style={{
            background: 'linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)',
            border: 'none',
            borderRadius: '8px',
            width: '28px',
            height: '28px',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <Send size={11} />
        </button>
      </form>
    </div>
  );
};
