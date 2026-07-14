"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, Building, ChevronRight, Maximize2 } from 'lucide-react';
import { CollegeImage } from './types';
import Image from 'next/image';

interface ExplorerProps {
  collegeIdOrSlug: string;
  collegeName: string;
}

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  images?: CollegeImage[];
  timestamp: Date;
}

const QUICK_SUGGESTIONS = [
  'Show hostel photos',
  'Show the central library',
  'Show research labs',
  'Show sports facilities',
  'Tell me about canteens & food'
];

export const AICampusExplorer: React.FC<ExplorerProps> = ({ collegeIdOrSlug, collegeName }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [activeZoomImage, setActiveZoomImage] = useState<string | null>(null);

  // Initialize with greeting
  useEffect(() => {
    setMessages([
      {
        sender: 'bot',
        text: `Hello! I am the **${collegeName} AI Explorer**. Ask me anything about our campus architecture, laboratories, hostels, library, dining messes, or athletic facilities. 

Try asking:
- *"Show me the central library"*
- *"What sports facilities are available?"*
- *"Show me the hostel dormitory rooms"`,
        timestamp: new Date()
      }
    ]);
  }, [collegeName]);

  // Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;
    
    // Append User Message
    const userMsg: ChatMessage = {
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const res = await fetch(`http://localhost:5000/api/colleges/${collegeIdOrSlug}/ai-explorer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend })
      });

      if (!res.ok) throw new Error('API server returned error');
      
      const data = await res.json();
      
      // Append Bot Message
      const botMsg: ChatMessage = {
        sender: 'bot',
        text: data.reply || 'Sorry, I couldn\'t process that question right now.',
        images: data.images || [],
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        sender: 'bot',
        text: 'Failed to communicate with AI counselor. Check your backend status.',
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '520px',
      background: 'white',
      borderRadius: '16px',
      overflow: 'hidden'
    }}>
      
      {/* Bot Header */}
      <div style={{
        padding: '16px 20px',
        background: 'linear-gradient(135deg, hsl(var(--bg-skyblue)) 0%, hsl(var(--bg-lavender)) 100%)',
        borderBottom: '1px solid rgba(0,0,0,0.05)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="animate-float" style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            background: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
          }}>
            <Bot size={20} color="hsl(var(--secondary-purple))" />
          </div>
          <div>
            <strong style={{ fontSize: '13.5px', color: 'hsl(var(--text-primary))', display: 'block', fontFamily: 'var(--font-display)' }}>
              Campus Virtual Advisor
            </strong>
            <span style={{ fontSize: '10.5px', color: 'hsl(var(--text-muted))', display: 'block' }}>
              Online • AI Explorer Agent
            </span>
          </div>
        </div>
        <Sparkles size={16} color="hsl(var(--secondary-purple))" className="animate-pulse-slow" />
      </div>

      {/* Messages Stage */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        background: 'rgba(250, 248, 245, 0.4)'
      }}>
        {messages.map((msg, index) => {
          const isBot = msg.sender === 'bot';
          return (
            <div key={index} style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: isBot ? 'flex-start' : 'flex-end',
              width: '100%'
            }}>
              <div style={{
                display: 'flex',
                gap: '8px',
                maxWidth: '85%',
                flexDirection: isBot ? 'row' : 'row-reverse',
                alignItems: 'flex-start'
              }}>
                {/* Bubble Avatar */}
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: isBot ? 'hsl(var(--bg-lavender))' : 'hsl(var(--bg-skyblue))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px',
                  flexShrink: 0,
                  marginTop: '4px'
                }}>
                  {isBot ? <Bot size={14} color="hsl(var(--secondary-purple))" /> : <User size={14} color="hsl(var(--primary-cyan))" />}
                </div>

                {/* Text Bubble */}
                <div style={{
                  background: isBot ? 'white' : 'linear-gradient(135deg, hsl(var(--primary-cyan)) 0%, hsl(var(--secondary-purple)) 100%)',
                  color: isBot ? 'hsl(var(--text-primary))' : 'white',
                  padding: '12px 16px',
                  borderRadius: isBot ? '0px 16px 16px 16px' : '16px 0px 16px 16px',
                  fontSize: '12.5px',
                  lineHeight: '1.5',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                  whiteSpace: 'pre-wrap',
                  border: isBot ? '1px solid rgba(0,0,0,0.04)' : 'none'
                }}>
                  {msg.text}
                </div>
              </div>

              {/* Matched photo attachments */}
              {isBot && msg.images && msg.images.length > 0 && (
                <div style={{
                  paddingLeft: '36px',
                  marginTop: '8px',
                  width: '100%'
                }}>
                  <span style={{ fontSize: '10px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px' }}>
                    🔗 Matching campus visual attachments:
                  </span>
                  
                  {/* Photo slides */}
                  <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '6px', maxWidth: '90%' }}>
                    {msg.images.map((img) => (
                      <div
                        key={img.id}
                        onClick={() => setActiveZoomImage(img.imageUrl)}
                        style={{
                          width: '140px',
                          height: '90px',
                          position: 'relative',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          flexShrink: 0,
                          cursor: 'pointer',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                        }}
                      >
                        <Image
                          src={img.imageUrl}
                          alt={img.title}
                          fill
                          sizes="140px"
                          style={{ objectFit: 'cover' }}
                        />
                        <div style={{
                          position: 'absolute',
                          bottom: 0, left: 0, right: 0,
                          background: 'rgba(0,0,0,0.6)',
                          color: 'white',
                          fontSize: '8.5px',
                          padding: '2px 6px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>
                          {img.category}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', alignSelf: 'flex-start' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'hsl(var(--bg-lavender))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={14} color="hsl(var(--secondary-purple))" />
            </div>
            <div style={{ display: 'flex', gap: '4px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#9ca3af', animation: 'pulse-slow 1s infinite alternate' }} />
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#9ca3af', animation: 'pulse-slow 1s infinite alternate 0.2s' }} />
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#9ca3af', animation: 'pulse-slow 1s infinite alternate 0.4s' }} />
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggestion Chips */}
      <div style={{
        padding: '8px 16px',
        background: 'rgba(0,0,0,0.01)',
        display: 'flex',
        gap: '6px',
        overflowX: 'auto',
        borderTop: '1px solid rgba(0,0,0,0.03)'
      }}>
        {QUICK_SUGGESTIONS.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(chip)}
            style={{
              padding: '6px 12px',
              borderRadius: '20px',
              border: '1px solid rgba(124, 58, 237, 0.15)',
              background: 'white',
              fontSize: '10.5px',
              color: 'hsl(var(--secondary-purple))',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'var(--transition-smooth)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'hsl(var(--bg-lavender))';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'white';
            }}
          >
            {chip} <ChevronRight size={10} style={{ display: 'inline' }} />
          </button>
        ))}
      </div>

      {/* Input controls */}
      <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputText); }} style={{
        padding: '12px 16px',
        borderTop: '1px solid rgba(0,0,0,0.05)',
        display: 'flex',
        gap: '10px',
        background: 'white'
      }}>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`Ask about ${collegeName} hostels, library, labs, sports...`}
          className="form-input"
          style={{ flex: 1, padding: '10px 14px', borderRadius: '24px' }}
        />
        <button type="submit" className="gradient-btn" style={{ width: '42px', height: '42px', borderRadius: '50%', padding: 0 }}>
          <Send size={16} />
        </button>
      </form>

      {/* Image Preview Lightbox */}
      {activeZoomImage && (
        <div 
          onClick={() => setActiveZoomImage(null)}
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.9)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <div style={{ position: 'relative', width: '80%', height: '80%' }}>
            <Image
              src={activeZoomImage}
              alt="Zoomed campus image"
              fill
              style={{ objectFit: 'contain' }}
            />
            <button 
              onClick={() => setActiveZoomImage(null)}
              className="tab-btn"
              style={{
                position: 'absolute',
                top: '-40px',
                right: '0px',
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                color: 'white',
                padding: '6px 12px'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
