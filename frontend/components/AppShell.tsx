"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AIChatCounselor } from './AIChatCounselor';
import { 
  Globe, Compass, Award, MessageSquare, Search, Briefcase, 
  BarChart2, User, Bot, X, Heart, Home as HomeIcon, 
  Bell, LogOut, GraduationCap, ArrowRight
} from 'lucide-react';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ email: string; role: 'Student' | 'Admin' | 'Moderator' } | null>(null);
  const [counselorOpen, setCounselorOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  // Restore Session
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetch('http://localhost:5000/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      .then(res => {
        if (!res.ok) throw new Error('Invalid session');
        return res.json();
      })
      .then(data => {
        setUser({ email: data.email, role: data.role });
      })
      .catch(err => {
        console.error('Auto login failed:', err);
        localStorage.removeItem('token');
      });
    }
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    router.push('/');
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      router.push(`/colleges?search=${encodeURIComponent(globalSearch)}`);
    }
  };

  // Determine active route state
  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname?.startsWith(path)) return true;
    return false;
  };

  return (
    <div className="shell-container">
      {/* LEFT SIDEBAR NAVIGATION */}
      <aside className="sidebar">
        {/* Brand Logo */}
        <Link href="/" style={{ textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', marginBottom: '10px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'linear-gradient(135deg, hsl(var(--primary-cyan)) 0%, hsl(var(--secondary-purple)) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(124, 58, 237, 0.25)' }}>
              <GraduationCap color="white" size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: '18px', fontFamily: 'var(--font-display)', color: 'hsl(var(--text-primary))', fontWeight: 800, lineHeight: 1.1 }}>
                CollegeCompass
              </h2>
              <span style={{ display: 'block', fontSize: '9px', color: 'hsl(var(--text-muted))', letterSpacing: '0.04em' }}>Find. Compare. Decided.</span>
            </div>
          </div>
        </Link>

        {/* Sidebar Navigation Items */}
        <nav className="sidebar-nav">
          <Link href="/" className={`sidebar-item ${isActive('/') ? 'active' : ''}`}>
            <HomeIcon size={16} /> Home
          </Link>
          <Link href="/colleges" className={`sidebar-item ${isActive('/colleges') || isActive('/college') ? 'active' : ''}`}>
            <Search size={16} /> Colleges
          </Link>
          <Link href="/globe" className={`sidebar-item ${isActive('/globe') ? 'active' : ''}`}>
            <Globe size={16} /> 3D Earth Globe
          </Link>
          <Link href="/recommendation" className={`sidebar-item ${isActive('/recommendation') ? 'active' : ''}`}>
            <Compass size={16} /> AI Counselor
          </Link>
          <Link href="/predictor" className={`sidebar-item ${isActive('/predictor') ? 'active' : ''}`}>
            <Award size={16} /> Rank Predictor
          </Link>
          <Link href="/compare" className={`sidebar-item ${isActive('/compare') ? 'active' : ''}`}>
            Compare
          </Link>
          <Link href="/scholarships" className={`sidebar-item ${isActive('/scholarships') ? 'active' : ''}`}>
            Scholarships
          </Link>
          <Link href="/community" className={`sidebar-item ${isActive('/community') ? 'active' : ''}`}>
            Community Q&A
          </Link>
          <Link href="/career" className={`sidebar-item ${isActive('/career') ? 'active' : ''}`}>
            <Briefcase size={16} /> Career Path
          </Link>
          <Link href="/analytics" className={`sidebar-item ${isActive('/analytics') ? 'active' : ''}`}>
            <BarChart2 size={16} /> Analytics
          </Link>
          {user && (
            <Link href="/saved" className={`sidebar-item ${isActive('/saved') ? 'active' : ''}`}>
              <Heart size={16} color="#ff007f" /> Saved Colleges
            </Link>
          )}
          {user?.role === 'Admin' && (
            <Link href="/admin" className={`sidebar-item ${isActive('/admin') ? 'active' : ''}`} style={{ color: 'hsl(var(--primary-cyan))' }}>
              Admin Panel
            </Link>
          )}
        </nav>

        {/* Auth / Profile & Signout at Sidebar Bottom */}
        <div style={{ borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '16px', marginTop: 'auto' }}>
          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'hsl(var(--bg-lavender))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold', color: 'hsl(var(--secondary-purple))' }}>
                  {user.email[0].toUpperCase()}
                </div>
                <div style={{ overflow: 'hidden' }}>
                  <span style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'hsl(var(--text-primary))', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                    {user.email.split('@')[0]}
                  </span>
                  <span className="badge badge-purple" style={{ fontSize: '8px', padding: '1px 4px' }}>{user.role}</span>
                </div>
              </div>
              <button onClick={handleLogout} className="outline-btn" style={{ padding: '6px 12px', fontSize: '11px', width: '100%', display: 'flex', justifyContent: 'center', gap: '6px' }}>
                <LogOut size={12} /> Sign Out
              </button>
            </div>
          ) : (
            <Link href="/auth" style={{ textDecoration: 'none' }}>
              <button className="gradient-btn" style={{ padding: '8px 16px', fontSize: '12px', width: '100%' }}>
                <User size={13} /> Access Portal
              </button>
            </Link>
          )}
        </div>
      </aside>

      {/* RIGHT MAIN CONTAINER */}
      <main className="main-content">
        {/* TOP BAR SEARCH HEADER */}
        <header className="top-bar">
          <form onSubmit={handleGlobalSearchSubmit} style={{ display: 'flex', gap: '8px', width: '400px' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={16} color="#9ca3af" style={{ position: 'absolute', left: '12px', top: '10px' }} />
              <input 
                type="text" 
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search colleges, locations, entrance exams..." 
                className="form-input"
                style={{ paddingLeft: '36px', height: '36px', fontSize: '12.5px', background: 'hsl(var(--bg-gray))', border: 'none' }}
              />
            </div>
            <button type="submit" className="gradient-btn" style={{ height: '36px', padding: '0 16px', fontSize: '12px' }}>
              Search
            </button>
          </form>

          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-muted))', position: 'relative' }}>
              <Bell size={18} />
              <span style={{ position: 'absolute', top: '0', right: '0', width: '6px', height: '6px', background: 'hsl(var(--accent-pink))', borderRadius: '50%' }} />
            </button>
            <div 
              onClick={() => user ? router.push('/saved') : router.push('/auth')}
              style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'hsl(var(--bg-skyblue))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'hsl(var(--primary-cyan))', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}
            >
              {user ? user.email[0].toUpperCase() : 'U'}
            </div>
          </div>
        </header>

        {/* PRIMARY STAGE CONTENT */}
        <div style={{ padding: '24px', flex: 1 }}>
          {children}
        </div>
      </main>

      {/* FLOATING AI ASSISTANT / COUNSELOR CHAT BUTTON (Bottom Right) */}
      <div style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '12px'
      }}>
        {/* Floating Chat window drawer */}
        {counselorOpen && (
          <div className="glass-panel" style={{
            width: '420px',
            height: '520px',
            background: 'white',
            boxShadow: '0 12px 40px rgba(31, 38, 135, 0.1)',
            borderRadius: '16px',
            border: '1px solid rgba(124, 58, 237, 0.15)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}>
            {/* Header */}
            <div style={{
              background: 'linear-gradient(135deg, hsl(var(--bg-skyblue)) 0%, hsl(var(--bg-lavender)) 100%)',
              padding: '12px 16px',
              borderBottom: '1px solid rgba(0,0,0,0.05)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bot size={18} color="hsl(var(--secondary-purple))" />
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'hsl(var(--text-primary))' }}>Live AI Study Advisor</span>
              </div>
              <button 
                onClick={() => setCounselorOpen(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-muted))' }}
              >
                <X size={16} />
              </button>
            </div>
            {/* Embedded Counselor Chat */}
            <div style={{ flex: 1, overflowY: 'auto', background: 'transparent' }}>
              <AIChatCounselor />
            </div>
          </div>
        )}

        {/* Floating Bubble Button */}
        <button 
          onClick={() => setCounselorOpen(!counselorOpen)}
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, hsl(var(--primary-cyan)) 0%, hsl(var(--secondary-purple)) 100%)',
            border: 'none',
            boxShadow: '0 8px 24px rgba(59, 130, 246, 0.3)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
            position: 'relative'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.08) translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 12px 32px rgba(124, 58, 237, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1) translateY(0px)';
            e.currentTarget.style.boxShadow = '0 8px 24px rgba(59, 130, 246, 0.3)';
          }}
        >
          {counselorOpen ? <X size={22} color="white" /> : <Bot size={22} color="white" />}
          
          {!counselorOpen && (
            <span style={{
              position: 'absolute',
              top: '0',
              right: '0',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: 'hsl(var(--accent-pink))',
              border: '2px solid white',
              boxShadow: '0 0 8px hsl(var(--accent-pink))'
            }} />
          )}
        </button>
      </div>
    </div>
  );
};
