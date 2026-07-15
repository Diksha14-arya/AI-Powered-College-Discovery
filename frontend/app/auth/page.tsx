"use client";
import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Sparkles, Mail, Lock, User, LogIn, UserPlus, AlertCircle } from 'lucide-react';

export default function AuthPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setError('');

    try {
      if (isRegister) {
        // Handle account registration
        const regRes = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password })
        });
        const regData = await regRes.json();
        
        if (!regRes.ok) {
          throw new Error(regData.error || 'Registration failed');
        }
      }

      // Handle sign in
      const res = await signIn('credentials', {
        redirect: false,
        email,
        password
      });

      if (res?.error) {
        throw new Error(res.error || 'Invalid credentials');
      }

      router.push('/saved');
      router.refresh();

    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '75vh', color: '#ffffff' }}>
      <div style={{
        background: '#0e1420',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '24px',
        padding: '36px',
        width: '100%',
        maxWidth: '380px',
        boxShadow: '0 12px 48px rgba(0,0,0,0.4)',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '8px', letterSpacing: '-0.01em' }}>
            <Sparkles size={16} color="#c084fc" /> {isRegister ? 'Join CampusVerse' : 'Welcome Back'}
          </h2>
          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>
            {isRegister ? 'Create an account to save favorite colleges' : 'Sign in to access your student locker'}
          </p>
        </div>

        {error && (
          <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.2)', padding: '10px 14px', borderRadius: '12px', color: '#ff3b30', fontSize: '11.5px' }}>
            <AlertCircle size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {isRegister && (
            <div>
              <label style={labelStyle}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={13} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                <input 
                  type="text"
                  placeholder="e.g. Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label style={labelStyle}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={13} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
              <input 
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Account Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={13} color="rgba(255,255,255,0.3)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
              <input 
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="gradient-btn"
            style={{ width: '100%', padding: '10px', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '6px' }}
          >
            {loading ? 'Processing...' : isRegister ? <><UserPlus size={13} /> Create Account</> : <><LogIn size={13} /> Sign In</>}
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '14px' }}>
          <button 
            onClick={() => { setIsRegister(!isRegister); setError(''); }}
            style={{ background: 'transparent', border: 'none', color: '#8b5cf6', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
          >
            {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>

      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '10px',
  fontWeight: 700,
  color: 'rgba(255,255,255,0.4)',
  textTransform: 'uppercase',
  marginBottom: '5px',
  letterSpacing: '0.04em'
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '10px',
  padding: '8px 12px 8px 36px',
  color: '#ffffff',
  fontSize: '12px',
  outline: 'none'
};
