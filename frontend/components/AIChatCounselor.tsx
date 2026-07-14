"use client";
import React, { useState, useRef, useEffect } from 'react';
import { Send, Upload, FileText, Sparkles, Mic, Paperclip, X } from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  attachmentName?: string;
}

export const AIChatCounselor: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'ai',
      text: '### Hello Aspirant! 🎓\n\nI am your AI study advisor. I can help you evaluate course roadmaps, compare college options, suggest financial aid schemes, and run ATS resume scans.\n\n*What specific guidance are you looking for today?*'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && !fileName) return;

    const userMessageText = input.trim() || `Uploaded resume document: ${fileName}`;
    const newMsg: ChatMessage = {
      sender: 'user',
      text: userMessageText,
      attachmentName: fileName || undefined
    };

    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setFileName(null);
    setLoading(true);

    fetch('http://localhost:5000/api/counselor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessageText })
    })
      .then(res => res.json())
      .then(data => {
        setMessages(prev => [...prev, { sender: 'ai', text: data.reply }]);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to get counselor response:', err);
        setMessages(prev => [...prev, { 
          sender: 'ai', 
          text: '⚠️ **Error**: Failed to establish connection with the API server. Ensure the backend is active at `http://localhost:5000`.' 
        }]);
        setLoading(false);
      });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'transparent' }}>
      
      {/* Messages Drawer */}
      <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {messages.map((m, idx) => (
          <div 
            key={idx} 
            style={{
              alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}
          >
            <div 
              style={{
                background: m.sender === 'user' ? 'linear-gradient(135deg, hsl(var(--primary-cyan)) 0%, hsl(var(--secondary-purple)) 100%)' : 'rgba(0, 0, 0, 0.03)',
                border: m.sender === 'user' ? 'none' : '1px solid rgba(0,0,0,0.05)',
                color: m.sender === 'user' ? 'white' : 'hsl(var(--text-primary))',
                padding: '12px 16px',
                borderRadius: m.sender === 'user' ? '12px 12px 0 12px' : '12px 12px 12px 0',
                fontSize: '13px',
                lineHeight: '1.5'
              }}
            >
              {m.text.split('\n').map((line, lIdx) => {
                if (line.startsWith('### ')) {
                  return <h4 key={lIdx} style={{ fontSize: '14px', fontFamily: 'var(--font-display)', margin: '10px 0 6px 0', color: m.sender === 'user' ? 'white' : 'hsl(var(--text-primary))', fontWeight: 700 }}>{line.replace('### ', '')}</h4>;
                }
                if (line.startsWith('* ')) {
                  return <li key={lIdx} style={{ marginLeft: '16px', listStyleType: 'disc' }}>{line.replace('* ', '')}</li>;
                }
                if (line.startsWith('1. ') || line.startsWith('2. ') || line.startsWith('3. ')) {
                  return <div key={lIdx} style={{ marginLeft: '12px', marginTop: '6px' }}><strong>{line.split('. ')[0]}.</strong> {line.split('. ').slice(1).join('. ')}</div>;
                }
                return <p key={lIdx} style={{ margin: '4px 0' }}>{line}</p>;
              })}

              {m.attachmentName && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(0,0,0,0.05)', padding: '6px 10px', borderRadius: '8px', marginTop: '8px', border: '1px solid rgba(0,0,0,0.08)' }}>
                  <FileText size={14} color="hsl(var(--primary-cyan))" />
                  <span style={{ fontSize: '11px', color: 'hsl(var(--text-primary))' }}>{m.attachmentName} (ATS Scanned)</span>
                </div>
              )}
            </div>
            <span style={{ fontSize: '9px', color: 'hsl(var(--text-muted))', alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start' }}>
              {m.sender === 'user' ? 'You' : 'StudySphere Agent'}
            </span>
          </div>
        ))}

        {loading && (
          <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0, 0, 0, 0.02)', padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.04)' }}>
            <Sparkles size={14} className="animate-pulse-slow" color="hsl(var(--secondary-purple))" />
            <span style={{ fontSize: '12px', color: 'hsl(var(--text-muted))' }}>Thinking...</span>
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      {/* Microphone soundwave simulation */}
      {micActive && (
        <div style={{ background: 'rgba(59, 130, 246, 0.05)', borderTop: '1px solid rgba(59, 130, 246, 0.15)', padding: '8px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
          <span style={{ fontSize: '11px', color: 'hsl(var(--primary-cyan))', marginRight: '10px' }}>Listening...</span>
          <div style={{ display: 'flex', gap: '3px', alignItems: 'center', height: '16px' }}>
            {[8, 14, 18, 10, 16, 6, 12, 18, 10].map((h, i) => (
              <div 
                key={i} 
                style={{ 
                  width: '2px', 
                  height: `${h}px`, 
                  background: 'hsl(var(--primary-cyan))', 
                  borderRadius: '1px',
                  animation: `pulse-slow ${0.4 + i*0.05}s ease-in-out infinite`
                }} 
              />
            ))}
          </div>
        </div>
      )}

      {/* Form Input Footer */}
      <form onSubmit={handleSend} style={{ borderTop: '1px solid rgba(0,0,0,0.06)', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(255, 255, 255, 0.95)' }}>
        
        {fileName && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(59, 130, 246, 0.05)', padding: '6px 12px', borderRadius: '6px', border: '1px solid rgba(59, 130, 246, 0.1)' }}>
            <span style={{ fontSize: '11px', color: 'hsl(var(--primary-cyan))' }}>File Ready: {fileName}</span>
            <button type="button" onClick={() => setFileName(null)} style={{ background: 'transparent', border: 'none', color: 'hsl(var(--accent-pink))', cursor: 'pointer', fontSize: '11px' }}>Remove</button>
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          
          {/* File Upload Trigger */}
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '38px', height: '38px', borderRadius: '8px', background: 'white', border: '1px solid rgba(0,0,0,0.1)', cursor: 'pointer', transition: 'var(--transition-smooth)' }}>
            <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} style={{ display: 'none' }} />
            <Paperclip size={16} color="#9ca3af" />
          </label>

          {/* Text Input */}
          <input 
            type="text" 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder={fileName ? 'Click send to upload file...' : 'Ask about admission roadmaps, fees, packages...'} 
            className="form-input"
            style={{ flex: 1, padding: '10px', background: 'hsl(var(--bg-gray))', border: 'none' }}
          />

          {/* Mic Trigger */}
          <button 
            type="button" 
            onClick={() => setMicActive(!micActive)} 
            style={{ width: '38px', height: '38px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: micActive ? 'rgba(59, 130, 246, 0.1)' : 'white', border: micActive ? '1px solid hsl(var(--primary-cyan))' : '1px solid rgba(0,0,0,0.1)', cursor: 'pointer' }}
            title="Toggle Voice Mic Input"
          >
            <Mic size={16} color={micActive ? 'hsl(var(--primary-cyan))' : '#9ca3af'} />
          </button>

          {/* Submit */}
          <button type="submit" className="gradient-btn" style={{ width: '38px', height: '38px', borderRadius: '8px', padding: 0 }}>
            <Send size={15} />
          </button>

        </div>
      </form>

    </div>
  );
};
