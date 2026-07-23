"use client";
import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, FileText } from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  attachmentName?: string;
}

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} style={{ fontWeight: 700 }}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function parseMarkdownFormatted(text: string, isUserMessage: boolean) {
  const textColor = isUserMessage ? '#ffffff' : '#111827';
  const lines = text.split('\n');
  return lines.map((line, lIdx) => {
    const trimmed = line.trim();
    if (!trimmed) return null;

    if (trimmed.startsWith('### ')) {
      return (
        <h4 key={lIdx} style={{ fontSize: '14px', margin: '10px 0 6px 0', color: textColor, fontWeight: 700 }}>
          {trimmed.replace('### ', '')}
        </h4>
      );
    }
    if (trimmed.startsWith('#### ')) {
      return (
        <h5 key={lIdx} style={{ fontSize: '13px', margin: '8px 0 4px 0', color: textColor, fontWeight: 600 }}>
          {trimmed.replace('#### ', '')}
        </h5>
      );
    }
    if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      const content = trimmed.replace(/^[\*\-]\s+/, '');
      return (
        <li key={lIdx} style={{ marginLeft: '16px', listStyleType: 'disc', margin: '3px 0', color: textColor }}>
          {renderInlineBold(content)}
        </li>
      );
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
      if (numMatch) {
        return (
          <div key={lIdx} style={{ marginLeft: '12px', marginTop: '4px', color: textColor }}>
            <strong>{numMatch[1]}.</strong> {renderInlineBold(numMatch[2])}
          </div>
        );
      }
    }
    return (
      <p key={lIdx} style={{ margin: '4px 0', color: textColor, lineHeight: '1.5' }}>
        {renderInlineBold(line)}
      </p>
    );
  });
}

export const AIChatCounselor: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'ai',
      text: '### Hello Aspirant! 🎓\n\nI am your CampusVerse AI study advisor. Ask me about university fees, placement packages, course comparisons, or eligibility ranks.'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sessionIdRef = useRef<string>(
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const textToSend = input.trim();
    if (!textToSend && !fileName) return;
    if (loading) return;

    const userMessageText = fileName
      ? (textToSend ? `[Uploaded Resume: ${fileName}] ${textToSend}` : `[Uploaded Resume: ${fileName}] Please perform an ATS scan and profile evaluation on this resume document.`)
      : textToSend;

    console.log('[AIChatCounselor] Sending user message:', userMessageText);

    // 1. Immediately append user message to state
    const userMsg: ChatMessage = {
      sender: 'user',
      text: userMessageText,
      attachmentName: fileName || undefined
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setFileName(null);
    setLoading(true);

    // 2. Trigger API fetch
    fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessageText, sessionId: sessionIdRef.current })
    })
      .then(async res => {
        const data = await res.json();
        console.log('[AIChatCounselor] API response status:', res.status, data);
        if (!res.ok) {
          throw new Error(data.error || 'Failed to fetch AI reply');
        }
        return data;
      })
      .then(data => {
        const replyText = data.reply || 'CampusVerse AI is unable to provide a response right now.';
        setMessages(prev => [...prev, { sender: 'ai', text: replyText }]);
      })
      .catch(err => {
        console.error('[AIChatCounselor] API request failed:', err);
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: 'Unable to contact AI Agent. Please try again.'
        }]);
      })
      .finally(() => {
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
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      width: '100%',
      background: '#ffffff',
      overflow: 'hidden',
      minHeight: 0
    }}>
      
      {/* Messages Section */}
      <div style={{
        flex: 1,
        padding: '16px 20px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        background: '#ffffff',
        minHeight: 0
      }}>
        {messages.map((m, idx) => {
          const isUser = m.sender === 'user';
          return (
            <div 
              key={idx} 
              style={{
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px'
              }}
            >
              <div 
                style={{
                  background: isUser ? '#2563eb' : '#f8fafc',
                  border: isUser ? 'none' : '1px solid #e5e7eb',
                  color: isUser ? '#ffffff' : '#111827',
                  padding: '12px 16px',
                  borderRadius: isUser ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                  fontSize: '13.5px',
                  lineHeight: '1.5',
                  boxShadow: isUser ? '0 2px 6px rgba(37,99,235,0.2)' : '0 1px 3px rgba(0,0,0,0.05)'
                }}
              >
                {parseMarkdownFormatted(m.text, isUser)}

                {m.attachmentName && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: isUser ? 'rgba(255,255,255,0.15)' : '#e2e8f0',
                    padding: '6px 10px',
                    borderRadius: '8px',
                    marginTop: '8px'
                  }}>
                    <FileText size={14} color={isUser ? '#ffffff' : '#2563eb'} />
                    <span style={{ fontSize: '11px', color: isUser ? '#ffffff' : '#1e293b', fontWeight: 600 }}>
                      {m.attachmentName} (ATS Scanned)
                    </span>
                  </div>
                )}
              </div>
              <span style={{
                fontSize: '10px',
                color: '#6b7280',
                fontWeight: 500,
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                padding: '0 4px'
              }}>
                {isUser ? 'You' : 'CampusVerse AI Agent'}
              </span>
            </div>
          );
        })}

        {loading && (
          <div style={{
            alignSelf: 'flex-start',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: '#f8fafc',
            border: '1px solid #e5e7eb',
            padding: '10px 16px',
            borderRadius: '12px',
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
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} style={{
        borderTop: '1px solid #e5e7eb',
        padding: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        background: '#ffffff',
        flexShrink: 0
      }}>
        
        {fileName && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#eff6ff',
            padding: '6px 12px',
            borderRadius: '6px',
            border: '1px solid #bfdbfe'
          }}>
            <span style={{ fontSize: '11px', color: '#1d4ed8', fontWeight: 600 }}>File Ready: {fileName}</span>
            <button
              type="button"
              onClick={() => setFileName(null)}
              style={{ background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}
            >
              Remove
            </button>
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          
          {/* File Upload Trigger */}
          <label style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: '8px',
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            cursor: 'pointer',
            flexShrink: 0
          }}>
            <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} style={{ display: 'none' }} />
            <Paperclip size={18} color="#6b7280" />
          </label>

          {/* Text Input */}
          <input 
            type="text" 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder={fileName ? 'Click send to upload file for ATS scan...' : 'Ask about admission roadmaps, fees, packages...'} 
            disabled={loading}
            style={{
              flex: 1,
              padding: '10px 14px',
              background: '#ffffff',
              color: '#111827',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '13.5px',
              outline: 'none'
            }}
          />

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading || (!input.trim() && !fileName)}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              background: (loading || (!input.trim() && !fileName)) ? '#94a3b8' : '#2563eb',
              color: '#ffffff',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: (loading || (!input.trim() && !fileName)) ? 'not-allowed' : 'pointer',
              flexShrink: 0,
              transition: 'background 0.2s'
            }}
          >
            <Send size={16} color="#ffffff" />
          </button>

        </div>
      </form>

    </div>
  );
};
