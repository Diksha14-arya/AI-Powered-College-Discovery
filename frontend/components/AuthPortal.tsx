"use client";
import React, { useState } from 'react';
import { Key, ShieldAlert } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AuthProps {
  onLoginSuccess: (user: { email: string; role: 'Student' | 'Admin' | 'Moderator' }) => void;
}

export const AuthPortal: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Student' | 'Admin' | 'Moderator'>('Student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setError('');
    setLoading(true);

    try {
      const url = isLogin 
        ? 'http://localhost:5000/api/auth/login'
        : 'http://localhost:5000/api/auth/register';

      const body = isLogin 
        ? { email, password }
        : { email, password, role };

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      localStorage.setItem('token', data.token);

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 }
      });

      onLoginSuccess({ 
        email: data.user.email, 
        role: data.user.role 
      });
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '420px', margin: '40px auto' }}>
      <div className="glass-panel" style={{ padding: '30px', background: 'white' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'linear-gradient(135deg, hsl(var(--primary-cyan)) 0%, hsl(var(--secondary-purple)) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto', boxShadow: '0 4px 12px rgba(124, 58, 237, 0.2)' }}>
            <Key color="white" size={20} />
          </div>
          <h3 style={{ fontSize: '20px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', fontWeight: 800 }}>
            StudySphere {isLogin ? 'Login' : 'Registration'}
          </h3>
          <p style={{ color: 'hsl(var(--text-muted))', fontSize: '12px', marginTop: '2px' }}>
            {isLogin 
              ? 'Access your personalized dashboard and saved colleges.'
              : 'Create a student profile to start bookmarking and reviewing.'}
          </p>
        </div>

        {error && (
          <div style={{
            background: '#fee2e2',
            border: '1px solid #fca5a5',
            borderRadius: '8px',
            padding: '10px 12px',
            color: '#ef4444',
            fontSize: '12.5px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <ShieldAlert size={14} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div>
            <label style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px', fontWeight: 500 }}>Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. student@studysphere.in" 
              className="form-input"
              style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}
              required
            />
          </div>

          <div>
            <label style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px', fontWeight: 500 }}>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" 
              className="form-input"
              style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}
              required
            />
          </div>

          {!isLogin && (
            <div>
              <label style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px', fontWeight: 500 }}>Authorized Role</label>
              <select 
                value={role} 
                onChange={(e) => setRole(e.target.value as any)} 
                className="form-select"
                style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}
              >
                <option value="Student">Student (Default)</option>
                <option value="Admin">Administrator</option>
                <option value="Moderator">Moderator</option>
              </select>
            </div>
          )}

          <button 
            type="submit" 
            className="gradient-btn" 
            style={{ padding: '12px', width: '100%', marginTop: '8px', opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
          
          <div style={{ textAlign: 'center', marginTop: '12px' }}>
            <button 
              type="button" 
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }} 
              style={{ background: 'transparent', border: 'none', color: 'hsl(var(--secondary-purple))', cursor: 'pointer', fontSize: '12.5px', fontWeight: 500 }}
            >
              {isLogin 
                ? "Don't have an account? Sign Up" 
                : "Already have an account? Sign In"}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
