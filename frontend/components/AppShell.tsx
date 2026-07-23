"use client";
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AIChatCounselor } from './AIChatCounselor';
import { 
  Globe, Compass, Award, MessageSquare, Search, Briefcase, 
  BarChart2, User, Bot, X, Heart, Home as HomeIcon, 
  Bell, LogOut, GraduationCap, ArrowRight, ArrowLeftRight
} from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const BackgroundShape = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = clock.getElapsedTime() * 0.05;
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.08;
    }
  });
  return (
    <mesh ref={meshRef}>
      <torusKnotGeometry args={[1.5, 0.45, 120, 16]} />
      <meshBasicMaterial color="#8b5cf6" wireframe transparent opacity={0.07} />
    </mesh>
  );
};


interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ email: string; role: 'Student' | 'Admin' | 'Moderator' } | null>(null);
  const [counselorOpen, setCounselorOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [mounted, setMounted] = useState(false);

  // Custom cursor position and interactive states
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [glowPos, setGlowPos] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);
  const [showCursor, setShowCursor] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Suppress external browser extension or automation tool errors to prevent Next.js terminal console spam
    const handleWindowError = (e: ErrorEvent) => {
      if (e.message && (
        e.message.includes("setting 'value'") ||
        e.message.includes("properties of undefined") ||
        e.message.includes("properties of null")
      )) {
        e.preventDefault();
      }
    };
    
    window.addEventListener('error', handleWindowError);
    return () => {
      window.removeEventListener('error', handleWindowError);
    };
  }, []);

  // Handle desktop resize checks and custom cursor mouse tracking
  useEffect(() => {
    const checkDesktop = () => {
      setShowCursor(window.innerWidth >= 810);
    };
    checkDesktop();
    window.addEventListener('resize', checkDesktop);

    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;
      
      const isLinkOrBtn = 
        target.tagName === 'A' || 
        target.tagName === 'BUTTON' || 
        target.closest('a') || 
        target.closest('button') || 
        target.style.cursor === 'pointer' ||
        target.classList.contains('sidebar-item') ||
        target.classList.contains('gradient-btn') ||
        target.classList.contains('outline-btn') ||
        target.classList.contains('tab-btn');
        
      setIsHovering(!!isLinkOrBtn);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('resize', checkDesktop);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  // Slow-lag smooth easing animation for the outer cursor glow
  useEffect(() => {
    if (!showCursor) return;
    let animId: number;
    const updateGlow = () => {
      setGlowPos((prev) => {
        const dx = mousePos.x - prev.x;
        const dy = mousePos.y - prev.y;
        return {
          x: prev.x + dx * 0.18,
          y: prev.y + dy * 0.18
        };
      });
      animId = requestAnimationFrame(updateGlow);
    };
    animId = requestAnimationFrame(updateGlow);
    return () => cancelAnimationFrame(animId);
  }, [mousePos, showCursor]);


  // Restore Session
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetch('/api/auth/me', {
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
    <div className="shell-container" style={{ position: 'relative', overflow: 'hidden' }}>
      {mounted && (
        <div style={{ position: 'fixed', top: '-30px', right: '-30px', width: '380px', height: '380px', zIndex: 0, pointerEvents: 'none', mixBlendMode: 'screen', opacity: 0.9 }}>
          <Canvas camera={{ position: [0, 0, 4] }}>
            <BackgroundShape />
          </Canvas>
        </div>
      )}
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
            <ArrowLeftRight size={16} /> Compare
          </Link>
          <Link href="/scholarships" className={`sidebar-item ${isActive('/scholarships') ? 'active' : ''}`}>
            <GraduationCap size={16} /> Scholarships
          </Link>
          <Link href="/community" className={`sidebar-item ${isActive('/community') ? 'active' : ''}`}>
            <MessageSquare size={16} /> Community Q&A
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
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px', marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="glass-panel" style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', gap: '10px', borderRadius: '12px', transform: 'none' }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #06b6d4 0%, #8b5cf6 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 'bold', color: 'white', boxShadow: '0 0 10px rgba(139, 92, 246, 0.3)' }}>
                {user ? user.email[0].toUpperCase() : 'DA'}
              </div>
              <span style={{ position: 'absolute', bottom: '0', right: '0', width: '8px', height: '8px', background: '#10b981', border: '1.5px solid #0E1420', borderRadius: '50%' }} />
            </div>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <span style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'white', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                {user ? user.email.split('@')[0] : 'Diksha Arya'}
              </span>
              <span style={{ display: 'block', fontSize: '9px', fontWeight: 600, color: '#c084fc', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {user ? `${user.role} Member` : 'Premium Member'}
              </span>
            </div>
          </div>
          {user ? (
            <button onClick={handleLogout} className="outline-btn" style={{ padding: '8px 12px', fontSize: '11px', width: '100%', display: 'flex', justifyContent: 'center', gap: '6px', background: 'rgba(255,255,255,0.02)', color: '#fff', borderColor: 'rgba(255,255,255,0.1)' }}>
              <LogOut size={12} /> Sign Out
            </button>
          ) : (
            <Link href="/auth" style={{ textDecoration: 'none' }}>
              <button className="gradient-btn" style={{ padding: '8px 16px', fontSize: '12.5px', width: '100%' }}>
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
        <div style={{ padding: '24px', flex: 1, minHeight: 0, overflow: 'hidden' }}>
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
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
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
      {showCursor && (
        <>
          <div 
            className={`custom-cursor ${isHovering ? 'hovering' : ''}`} 
            style={{ left: `${mousePos.x}px`, top: `${mousePos.y}px` }} 
          />
          <div 
            className={`cursor-glow ${isHovering ? 'hovering' : ''}`} 
            style={{ left: `${glowPos.x}px`, top: `${glowPos.y}px` }} 
          />
        </>
      )}
      </div>
    </div>
  );
};
