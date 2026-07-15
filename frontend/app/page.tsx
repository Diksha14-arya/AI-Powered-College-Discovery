"use client";
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { College } from '../components/types';
import { 
  Globe, Compass, Award, Search, CheckCircle, 
  ArrowRight, GraduationCap, Building, ShieldCheck, Zap,
  ArrowLeftRight, MessageSquare, Briefcase, BarChart2, Star
} from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import dynamic from 'next/dynamic';

// 3D holographic wireframe globe for the hero section background
const ThreeDHeroGlobe = () => {
  const groupRef = useRef<THREE.Group>(null);
  const globeRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const particleRef = useRef<THREE.Points>(null);

  // Generate random particles for a subtle AI data atmosphere
  const particleCount = 150;
  const positions = React.useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 2.2 + Math.random() * 2.8; // drift boundary
      arr[i] = r * Math.sin(phi) * Math.cos(theta);
      arr[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  // College nodes orbiting/floating around the central node
  const nodeCount = 9;
  const nodes = React.useMemo(() => {
    const list = [];
    for (let i = 0; i < nodeCount; i++) {
      const theta = (i / nodeCount) * 2 * Math.PI + 0.3;
      const phi = Math.acos((Math.random() * 1.6) - 0.8); // concentrate near equator
      const r = 1.65;
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);
      list.push(new THREE.Vector3(x, y, z));
    }
    return list;
  }, []);

  // AI connection lines network path
  const linePoints = React.useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < nodes.length; i++) {
      // Connect each node back to the center
      pts.push(new THREE.Vector3(0, 0, 0), nodes[i]);
      // Interconnect nodes sequentially
      const nextNode = nodes[(i + 1) % nodes.length];
      pts.push(nodes[i], nextNode);
    }
    return pts;
  }, [nodes]);

  useFrame(({ clock, pointer }) => {
    const elapsed = clock.getElapsedTime();

    // Slow rotation of central earth wireframe
    if (globeRef.current) {
      globeRef.current.rotation.y = elapsed * 0.10;
      globeRef.current.rotation.x = elapsed * 0.03;
    }

    // Outer pink planetary system ring rotation
    if (ringRef.current) {
      ringRef.current.rotation.z = -elapsed * 0.15;
      ringRef.current.rotation.x = Math.PI / 3.2 + Math.sin(elapsed * 0.08) * 0.08;
    }

    // Outer particle field rotation
    if (particleRef.current) {
      particleRef.current.rotation.y = -elapsed * 0.04;
    }

    // Parallax mouse hover response
    if (groupRef.current) {
      const targetX = pointer.x * 0.28;
      const targetY = pointer.y * 0.28;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -targetY, 0.06);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetX, 0.06);
      // Gentle floating animation
      groupRef.current.position.y = Math.sin(elapsed * 0.7) * 0.06;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Holographic Wireframe Earth Globe */}
      <mesh ref={globeRef}>
        <sphereGeometry args={[1.35, 24, 24]} />
        <meshBasicMaterial 
          wireframe 
          color="#06b6d4" 
          transparent 
          opacity={0.18} 
          toneMapped={false}
        />
      </mesh>

      {/* Internal Core Glow */}
      <mesh>
        <sphereGeometry args={[1.33, 16, 16]} />
        <meshBasicMaterial 
          color="#8b5cf6" 
          transparent 
          opacity={0.05} 
          toneMapped={false}
        />
      </mesh>

      {/* Outer planetary orbital rings */}
      <mesh ref={ringRef} rotation={[Math.PI / 3, 0, 0]}>
        <ringGeometry args={[1.60, 1.70, 64]} />
        <meshBasicMaterial 
          color="#ec4899" 
          transparent 
          opacity={0.12} 
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      <mesh rotation={[Math.PI / 4, Math.PI / 6, 0]}>
        <ringGeometry args={[2.05, 2.07, 64]} />
        <meshBasicMaterial 
          color="#06b6d4" 
          transparent 
          opacity={0.06} 
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Floating college node points */}
      {nodes.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial 
              color={idx % 2 === 0 ? "#06b6d4" : "#ec4899"} 
              transparent 
              opacity={0.7}
              toneMapped={false}
            />
          </mesh>
          {/* Subtle node halo */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.08, 0.10, 16]} />
            <meshBasicMaterial 
              color="#8b5cf6" 
              transparent 
              opacity={0.3} 
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* AI Network connected pathways */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(linePoints.flatMap(p => [p.x, p.y, p.z])), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial 
          color="#8b5cf6" 
          transparent 
          opacity={0.10} 
          linewidth={1}
        />
      </lineSegments>

      {/* Drift particles atmosphere */}
      <points ref={particleRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial 
          color="#ffffff" 
          size={0.03} 
          transparent 
          opacity={0.4} 
          sizeAttenuation={true}
        />
      </points>
    </group>
  );
};

// Client-only dynamic wrapper to prevent SSR conflicts and scale Canvas full-bleed behind content
const GlobeAnimation = dynamic(() => Promise.resolve(function GlobeAnimation() {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <Canvas 
        style={{ width: '100%', height: '100%', zIndex: 1, minHeight: '520px', pointerEvents: 'none' }} 
        camera={{ position: [0, 0, 3.8], fov: 60 }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <ThreeDHeroGlobe />
      </Canvas>
    </div>
  );
}), { ssr: false });

// Reusable wrapper to apply premium 3D mouse tilt interactive dynamics to any card
const TiltWrapper = ({ children, style = {}, className = "glass-panel", onClick }: { children: React.ReactNode; style?: React.CSSProperties; className?: string; onClick?: () => void }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!wrapperRef.current) return;
    const card = wrapperRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Smooth 3D tilt angle calculation based on hover vector
    const rotateX = ((centerY - y) / centerY) * 8; // max 8 degrees
    const rotateY = ((x - centerX) / centerX) * 8; // max 8 degrees
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    card.style.borderColor = 'hsl(var(--primary-cyan) / 0.35)';
    card.style.boxShadow = '0 12px 32px rgba(6, 182, 212, 0.18)';
  };

  const handleMouseLeave = () => {
    if (!wrapperRef.current) return;
    const card = wrapperRef.current;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0deg)';
    card.style.borderColor = 'rgba(255, 255, 255, 0.08)';
    card.style.boxShadow = '0 8px 32px 0 rgba(0, 0, 0, 0.37)';
  };

  return (
    <div 
      ref={wrapperRef}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transition: 'transform 0.1s ease, border-color 0.2s ease, box-shadow 0.2s ease',
        ...style
      }}
    >
      {children}
    </div>
  );
};

// Count-up animation helper subcomponent
const CountUp = ({ end, duration = 1500, suffix = "" }: { end: number; duration?: number; suffix?: string }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const val = Math.floor(progress * end);
      setCount(val);
      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      }
    };
    animationFrameId = window.requestAnimationFrame(step);

    return () => {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [end, duration]);

  return <span style={{ willChange: 'contents' }}>{count.toLocaleString('en-IN')}{suffix}</span>;
};

// 3D Tilt Card subcomponent for Campus Carousel
const TiltCard = ({ college, onClick }: { college: College; onClick: () => void }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((centerY - y) / centerY) * 12; // Max 12 degrees
    const rotateY = ((x - centerX) / centerX) * 12; // Max 12 degrees
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    card.style.borderColor = 'rgba(6, 182, 212, 0.45)';
    card.style.boxShadow = '0 16px 36px rgba(6, 182, 212, 0.2)';
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0deg)';
    card.style.borderColor = 'rgba(255, 255, 255, 0.08)';
    card.style.boxShadow = '0 8px 32px 0 rgba(0, 0, 0, 0.37)';
  };

  return (
    <div 
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        minWidth: '290px',
        height: '330px',
        background: 'rgba(17, 24, 39, 0.45)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '20px',
        padding: '20px',
        cursor: 'pointer',
        transition: 'transform 0.15s ease-out, border-color 0.3s, box-shadow 0.3s',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        willChange: 'transform, border-color, box-shadow'
      }}
    >
      {/* Background Image with visual dark gradient overlay */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundImage: `linear-gradient(to top, rgba(10, 10, 10, 0.95) 0%, rgba(10, 10, 10, 0.4) 50%, rgba(10, 10, 10, 0.1) 100%), url(${college.imageUrl || 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600'})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        zIndex: 0,
      }} />
      
      {/* Content overlay */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '8px' }}>
          <span className="badge badge-cyan" style={{ fontSize: '9px', background: 'rgba(6, 182, 212, 0.15)', borderColor: 'rgba(6, 182, 212, 0.3)', color: '#22d3ee' }}>
            NIRF #{college.nirfRank}
          </span>
          <span className="badge" style={{ fontSize: '9px', background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.1)', color: '#e5e7eb', display: 'flex', alignItems: 'center', gap: '3px' }}>
            <Star size={8} fill="#fbbf24" color="#fbbf24" /> {college.rating}
          </span>
        </div>
        
        <h4 style={{ fontSize: '17px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', marginBottom: '3px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
          {college.name}
        </h4>
        
        <p style={{ fontSize: '11.5px', color: 'rgba(255, 255, 255, 0.55)', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Building size={10} /> {college.city}, {college.state}
        </p>
      </div>
    </div>
  );
};

export default function Home() {
  const router = useRouter();
  const [colleges, setColleges] = useState<College[]>([]);
  const [statsLoaded, setStatsLoaded] = useState(false);
  
  // Home Page Rank Predictor Local State
  const [homeExam, setHomeExam] = useState('JEE Main');
  const [homePercentile, setHomePercentile] = useState('95');
  const [homeCategory, setHomeCategory] = useState('General');
  const [homePrediction, setHomePrediction] = useState<{ rank: string; colleges: { name: string; chance: string; slug: string }[] } | null>(null);

  // States for scroll progress indicator
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress((window.scrollY / totalScroll) * 100);
      }
    };
    
    // Initial compute
    handleScroll();
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Load colleges for home displays
  useEffect(() => {
    fetch('/api/colleges')
      .then(res => res.json())
      .then(data => {
        const list = Array.isArray(data) ? data : (data?.data || []);
        setColleges(list);
        setStatsLoaded(true);
      })
      .catch(err => {
        console.error('Failed to load colleges on home:', err);
        setStatsLoaded(true);
      });
  }, []);

  const handleHomePredict = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(homePercentile);
    if (isNaN(val)) return;

    let rank = 10000;
    let list: { name: string; chance: string; slug: string }[] = [];

    if (homeExam === 'JEE Main') {
      rank = Math.max(50, Math.floor(1200000 - (val * 12000)));
      list = [
        { name: 'NIT Trichy', chance: val > 98 ? '95%' : val > 95 ? '65%' : '20%', slug: 'nit-trichy' },
        { name: 'BITS Pilani', chance: val > 97 ? '90%' : val > 93 ? '70%' : '30%', slug: 'bits-pilani' },
        { name: 'IIIT Hyderabad', chance: val > 99 ? '95%' : val > 96 ? '60%' : '15%', slug: 'iiit-hyderabad' }
      ];
    } else {
      rank = Math.max(10, Math.floor(25000 - (val * 240)));
      list = [
        { name: 'IIT Bombay', chance: val > 99 ? '90%' : val > 97 ? '50%' : '10%', slug: 'iit-bombay' },
        { name: 'IIT Delhi', chance: val > 98 ? '92%' : val > 96 ? '60%' : '15%', slug: 'iit-delhi' },
        { name: 'IIT Roorkee', chance: val > 95 ? '85%' : val > 90 ? '55%' : '20%', slug: 'iit-roorkee' }
      ];
    }

    setHomePrediction({
      rank: rank.toLocaleString('en-IN'),
      colleges: list
    });
  };

  const topCollegesLogos = [
    { name: 'IIT Bombay', slug: 'iit-bombay', logoText: 'IITB', color: '#1E293B' },
    { name: 'IIT Delhi', slug: 'iit-delhi', logoText: 'IITD', color: '#1E293B' },
    { name: 'IISc Bangalore', slug: 'iisc-bangalore', logoText: 'IISc', color: '#1E293B' },
    { name: 'BITS Pilani', slug: 'bits-pilani', logoText: 'BITS', color: '#1E293B' },
    { name: 'IIM Ahmedabad', slug: 'iim-ahmedabad', logoText: 'IIMA', color: '#1E293B' },
    { name: 'JNU Delhi', slug: 'jnu-delhi', logoText: 'JNU', color: '#1E293B' },
    { name: 'AIIMS Delhi', slug: 'aiims-delhi', logoText: 'AIIMS', color: '#1E293B' },
    { name: 'NIT Trichy', slug: 'nit-trichy', logoText: 'NITT', color: '#1E293B' }
  ];

  const shortcuts = [
    { title: "3D Campus Tours", description: "Immersive digital twin walks", link: "/globe", icon: Globe, color: "#06b6d4" },
    { title: "AI Recommendations", description: "Personalized matching engine", link: "/recommendation", icon: Compass, color: "#8b5cf6" },
    { title: "Smart Compare", description: "Compare 3 colleges side-by-side", link: "/compare", icon: ArrowLeftRight, color: "#ec4899" },
    { title: "Admission Predictor", description: "JEE/NEET admission brackets", link: "/predictor", icon: Award, color: "#f97316" },
    { title: "Scholarship Finder", description: "Locate private & gov funding", link: "/scholarships", icon: GraduationCap, color: "#10b981" }
  ];

  return (
    <div className="main-container" style={{ display: 'flex', flexDirection: 'column', gap: '40px', position: 'relative', zIndex: 10, width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
      {/* ─── DYNAMIC VERTICAL PROGRESS INDICATOR ─── */}
      <div style={{
        position: 'fixed',
        top: '60px',
        left: '260px',
        right: 0,
        height: '3px',
        background: 'rgba(255, 255, 255, 0.03)',
        zIndex: 99,
        display: 'block'
      }}>
        <div style={{
          width: `${scrollProgress}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #06b6d4 0%, #8b5cf6 100%)',
          boxShadow: '0 0 10px #06b6d4',
          transition: 'width 0.1s ease-out'
        }} />
      </div>

      {/* PANEL 1: HERO BANNER */}
      <div style={{ width: '100%' }}>
        {/* ─── DYNAMIC DARK HERO BANNER ─── */}
        <section style={{
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(10, 10, 10, 0.95) 100%)',
          color: '#FFFFFF',
          borderRadius: '24px',
          padding: '85px 32px 65px 32px',
          position: 'relative',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          minHeight: '540px'
        }}>
          {/* Shifting Gradient Background (CSS Animated) */}
          <div className="hero-gradient-bg" style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 0,
            opacity: 0.85,
            pointerEvents: 'none'
          }} />

          {/* Moving Grid Overlay */}
          <div className="hero-grid-overlay" style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 0,
            opacity: 0.1,
            pointerEvents: 'none'
          }} />

          {/* 3D Background Canvas behind the content */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 1,
            pointerEvents: 'none',
            width: '100%',
            height: '100%',
            overflow: 'hidden'
          }}>
            <GlobeAnimation />
          </div>

          {/* Floating Glassmorphic Badges */}
          <div className="floating-badge-1" style={{
            position: 'absolute',
            left: '7%',
            top: '22%',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(6, 182, 212, 0.2)',
            boxShadow: '0 0 20px rgba(6, 182, 212, 0.15)',
            borderRadius: '12px',
            padding: '10px 16px',
            animation: 'gentleFloat 4s ease-in-out infinite'
          }}>
            <Zap size={14} color="#06b6d4" />
            <div style={{ textAlign: 'left' }}>
              <span style={{ display: 'block', fontSize: '11px', color: '#FFFFFF', fontWeight: 700 }}>AI Counselor Active</span>
              <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.45)' }}>Ready to assist</span>
            </div>
          </div>

          <div className="floating-badge-2" style={{
            position: 'absolute',
            right: '7%',
            bottom: '22%',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            boxShadow: '0 0 20px rgba(139, 92, 246, 0.15)',
            borderRadius: '12px',
            padding: '10px 16px',
            animation: 'gentleFloat 4s ease-in-out infinite 2s'
          }}>
            <Globe size={14} color="#8b5cf6" />
            <div style={{ textAlign: 'left' }}>
              <span style={{ display: 'block', fontSize: '11px', color: '#FFFFFF', fontWeight: 700 }}>3D Campus Twins</span>
              <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.45)' }}>Connected live</span>
            </div>
          </div>

          {/* Centered Hero Content Container */}
          <div className="hero-fade-in" style={{
            position: 'relative',
            zIndex: 10,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            maxWidth: '800px',
            width: '100%'
          }}>
            <span className="hero-stagger-1" style={{
              fontSize: '11px',
              textTransform: 'uppercase',
              letterSpacing: '0.22em',
              color: '#a855f7',
              background: 'rgba(139, 92, 246, 0.1)',
              padding: '6px 14px',
              borderRadius: '20px',
              border: '1px solid rgba(139, 92, 246, 0.25)',
              display: 'inline-block',
              marginBottom: '20px',
              fontWeight: 600,
              willChange: 'transform, opacity'
            }}>
              Next-Generation Admissions Platform
            </span>

            <h1 className="hero-stagger-2 hero-glowing-title" style={{
              fontSize: 'clamp(46px, 6.5vw, 84px)',
              fontFamily: 'var(--font-display)',
              fontWeight: 900,
              letterSpacing: '-0.04em',
              lineHeight: 1.05,
              background: 'linear-gradient(135deg, #fff 40%, #e0f2fe 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '20px',
              width: '100%',
              wordWrap: 'break-word',
              textAlign: 'center',
              willChange: 'transform, opacity'
            }}>
              College Compass
            </h1>

            <p className="hero-stagger-3" style={{
              fontSize: 'clamp(14px, 2vw, 17.5px)',
              color: 'var(--text-muted)',
              lineHeight: 1.6,
              marginBottom: '36px',
              maxWidth: '560px',
              marginLeft: 'auto',
              marginRight: 'auto',
              textAlign: 'center',
              willChange: 'transform, opacity'
            }}>
              Explore India's smartest AI-powered college discovery platform.
            </p>

            <div className="hero-stagger-4" style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', width: '100%' }}>
              <button 
                onClick={() => {
                  const el = document.getElementById('discovery-console');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="gradient-btn"
                style={{ padding: '14px 28px', fontSize: '14px', borderRadius: '12px' }}
              >
                Explore Dashboard <ArrowRight size={16} />
              </button>
              
              <button 
                onClick={() => router.push('/globe')}
                className="outline-btn"
                style={{ padding: '13px 26px', fontSize: '14px', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', color: '#fff', borderColor: 'rgba(255,255,255,0.12)' }}
              >
                Learn More
              </button>
            </div>
          </div>

          {/* Feature badges row - Centered beneath */}
          <div className="hero-stagger-5" style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '32px',
            marginTop: '50px',
            flexWrap: 'wrap',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            paddingTop: '30px',
            zIndex: 10,
            position: 'relative',
            width: '100%'
          }}>
            {[
              { label: '3D Campus twins', val: 'Interactive mapping' },
              { label: 'Cutoffs forecaster', val: 'Past database driven' },
              { label: 'Threaded Q&A', val: 'Direct senior advice' }
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Zap size={14} color="#06b6d4" className="animate-pulse" />
                <div style={{ textAlign: 'left' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#FFFFFF', fontWeight: 700 }}>{item.label}</span>
                  <span style={{ fontSize: '9.5px', color: 'rgba(255,255,255,0.45)' }}>{item.val}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* PANEL 2: PLATFORM CAPABILITIES & SHORTCUTS */}
      <div style={{ width: '100%' }}>
        {/* ─── "HOW IT WORKS" FEATURE SHORTCUTS ROW ─── */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff' }}>
            Interactive Platform Shortcuts
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            {shortcuts.map((shortcut, idx) => {
              const Icon = shortcut.icon;
              return (
                <TiltWrapper 
                  key={idx}
                  onClick={() => router.push(shortcut.link)}
                  style={{
                    padding: '18px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    alignItems: 'flex-start',
                    background: 'rgba(17, 24, 39, 0.45)'
                  }}
                >
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: `${shortcut.color}18`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: `1px solid ${shortcut.color}35`,
                    boxShadow: `0 0 10px ${shortcut.color}15`
                  }}>
                    <Icon size={16} color={shortcut.color} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#fff', marginBottom: '2px' }}>{shortcut.title}</h4>
                    <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.45)', lineHeight: 1.35 }}>{shortcut.description}</p>
                  </div>
                </TiltWrapper>
              );
            })}
          </div>
        </section>
      </div>

      {/* PANEL 3: FEATURED CAMPUSES CAROUSEL */}
      <div style={{ width: '100%' }}>
        {/* ─── CAMPUS CAROUSEL & VISUALS ─── */}
        <section id="discovery-console" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff' }}>
              Discover Top Campuses & Virtual Twins
            </h3>
            <button 
              onClick={() => router.push('/colleges')} 
              style={{ background: 'transparent', border: 'none', color: '#c084fc', fontWeight: 700, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              All Colleges Directory <ArrowRight size={12} />
            </button>
          </div>
          
          {/* Horizontal Tilt Carousel */}
          <div style={{ 
            display: 'flex', 
            gap: '20px', 
            overflowX: 'auto', 
            padding: '10px 4px 20px 4px', 
            scrollbarWidth: 'none', 
            WebkitOverflowScrolling: 'touch' 
          }}>
            {colleges.length > 0 ? (
              colleges.slice(0, 10).map((c) => (
                <TiltCard key={c.id} college={c} onClick={() => router.push(`/college/${c.slug}`)} />
              ))
            ) : (
              // Static fallback cards while loading
              topCollegesLogos.map((item, idx) => (
                <div 
                  key={idx}
                  onClick={() => router.push(`/college/${item.slug}`)}
                  style={{
                    minWidth: '290px',
                    height: '330px',
                    background: 'rgba(17, 24, 39, 0.45)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '20px',
                    padding: '20px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(to top, rgba(10, 10, 10, 0.95) 0%, rgba(10, 10, 10, 0.5) 100%)',
                    zIndex: 0
                  }} />
                  <div style={{ position: 'relative', zIndex: 10 }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 'bold', color: '#fff', marginBottom: '12px' }}>
                      {item.logoText}
                    </div>
                    <h4 style={{ fontSize: '17px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', marginBottom: '3px' }}>{item.name}</h4>
                    <p style={{ fontSize: '11.5px', color: 'rgba(255, 255, 255, 0.5)' }}>Seeded Institution</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* PANEL 4: 3 COLUMN DASHBOARD GRID */}
      <div style={{ width: '100%' }}>
        {/* ─── 3 COLUMN DASHBOARD GRID ─── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '24px' }}>
          
          {/* COLUMN 1 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Explore in 3D Card */}
            <TiltWrapper style={{ padding: '20px', background: 'rgba(17, 24, 39, 0.45)' }}>
              <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', marginBottom: '10px' }}>Explore in 3D</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: 1.45 }}>
                Launch the immersive, fully rotatable 3D globe to navigate global universities and inspect digital twin campus facilities.
              </p>
              <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255,255,255,0.06)', height: '110px', borderRadius: '12px', marginBottom: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Globe size={36} color="#06b6d4" className="animate-spin-slow" />
              </div>
              <button onClick={() => router.push('/globe')} className="gradient-btn" style={{ width: '100%', padding: '10px', fontSize: '12.5px' }}>
                Launch 3D Tour
              </button>
            </TiltWrapper>

            {/* Popular Courses */}
            <TiltWrapper style={{ padding: '20px', background: 'rgba(17, 24, 39, 0.45)' }}>
              <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', marginBottom: '12px' }}>Popular Streams</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {[
                  { title: 'B.Tech', desc: 'Engineering (4 Yrs)', bg: 'rgba(255,255,255,0.02)', course: 'B.Tech' },
                  { title: 'MBA', desc: 'Management (2 Yrs)', bg: 'rgba(255,255,255,0.02)', course: 'MBA' },
                  { title: 'B.Sc Research', desc: 'Sciences (3-4 Yrs)', bg: 'rgba(255,255,255,0.02)', course: 'B.Sc' },
                  { title: 'MBBS', desc: 'Medical (5.5 Yrs)', bg: 'rgba(255,255,255,0.02)', course: 'MBBS' },
                  { title: 'B.Des', desc: 'Design (4 Yrs)', bg: 'rgba(255,255,255,0.02)', course: 'B.Des' },
                  { title: 'B.A. LLB', desc: 'Law (5 Yrs)', bg: 'rgba(255,255,255,0.02)', course: 'LLB' }
                ].map((course, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => router.push(`/colleges?course=${encodeURIComponent(course.course)}`)}
                    style={{ background: course.bg, border: '1px solid rgba(255,255,255,0.04)', padding: '12px', borderRadius: '10px', cursor: 'pointer', transition: 'var(--transition-smooth)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.borderColor = 'rgba(6,182,212,0.2)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0px)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)';
                    }}
                  >
                    <strong style={{ fontSize: '13px', display: 'block', color: '#fff' }}>{course.title}</strong>
                    <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>{course.desc}</span>
                  </div>
                ))}
              </div>
            </TiltWrapper>
          </div>

          {/* COLUMN 2 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Platform Capabilities */}
            <TiltWrapper style={{ padding: '20px', background: 'rgba(17, 24, 39, 0.45)' }}>
              <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', marginBottom: '12px' }}>Platform Capabilities</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  'All Indian Colleges & Universities verified',
                  'Detailed fee structures and hostel data',
                  '3D Campus views and coordinates',
                  'AI-powered recommendations engine',
                  'Authentic user and student reviews',
                  'Predictor tools and scholarship hubs'
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                    <CheckCircle size={14} color="#10b981" style={{ flexShrink: 0 }} />
                    <span style={{ color: 'var(--text-primary)' }}>{item}</span>
                  </div>
                ))}
              </div>
            </TiltWrapper>

            {/* AI Recommendation Widget */}
            <TiltWrapper style={{ padding: '20px', background: 'rgba(17, 24, 39, 0.45)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <Compass size={20} color="#c084fc" />
                </div>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>AI Recommendation</h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Compute your ideal college matches</span>
                </div>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: 1.45 }}>
                Enter your budget, career priority, and course preferences to generate personalized rankings driven by placement forecasts.
              </p>
              <button onClick={() => router.push('/recommendation')} className="gradient-btn" style={{ width: '100%', padding: '10px', fontSize: '12.5px' }}>
                Get Recommendations
              </button>
            </TiltWrapper>
          </div>

          {/* COLUMN 3 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* AI Rank Predictor Widget */}
            <TiltWrapper style={{ padding: '20px', background: 'rgba(17, 24, 39, 0.45)' }}>
              <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', marginBottom: '10px' }}>Quick Rank Predictor</h3>
              
              <form onSubmit={handleHomePredict} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '10.5px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Select Exam Node</label>
                  <select 
                    value={homeExam} 
                    onChange={(e) => setHomeExam(e.target.value)}
                    className="form-select"
                    style={{ height: '36px', fontSize: '12px', padding: '6px 10px', background: 'rgba(0,0,0,0.18)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <option value="JEE Main">JEE Main</option>
                    <option value="JEE Advanced">JEE Advanced</option>
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '10.5px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Percentile / Score</label>
                    <input 
                      type="text" 
                      value={homePercentile} 
                      onChange={(e) => setHomePercentile(e.target.value)}
                      placeholder="e.g. 95" 
                      className="form-input"
                      style={{ height: '36px', fontSize: '12px', background: 'rgba(0,0,0,0.18)', border: '1px solid rgba(255,255,255,0.08)' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '10.5px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Category</label>
                    <select 
                      value={homeCategory} 
                      onChange={(e) => setHomeCategory(e.target.value)}
                      className="form-select"
                      style={{ height: '36px', fontSize: '12px', padding: '6px 10px', background: 'rgba(0,0,0,0.18)', border: '1px solid rgba(255,255,255,0.08)' }}
                    >
                      <option value="General">General</option>
                      <option value="OBC">OBC</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="gradient-btn" style={{ padding: '8px', fontSize: '12.5px', marginTop: '4px' }}>
                  Predict Rank & Colleges
                </button>
              </form>

              {homePrediction && (
                <div style={{ marginTop: '14px', background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Predicted Rank:</span>
                    <strong style={{ fontSize: '12.5px', color: '#c084fc' }}>{homePrediction.rank}</strong>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {homePrediction.colleges.map((c, i) => (
                      <div 
                        key={i} 
                        onClick={() => router.push(`/college/${c.slug}`)}
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '4px', cursor: 'pointer' }}
                      >
                        <span style={{ color: '#fff', textDecoration: 'underline' }}>{c.name}</span>
                        <span className="badge badge-cyan" style={{ fontSize: '9px', padding: '1px 5px', background: 'rgba(6,182,212,0.15)', borderColor: 'rgba(6,182,212,0.3)', color: '#22d3ee' }}>{c.chance} chance</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </TiltWrapper>

            {/* Dynamic Stat Counters Card */}
            <TiltWrapper style={{ padding: '20px', background: 'rgba(17, 24, 39, 0.45)' }}>
              <h3 style={{ fontSize: '15px', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', marginBottom: '12px' }}>Real-time Database Metrics</h3>
              {statsLoaded ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ background: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.04)', padding: '10px', borderRadius: '10px', textAlign: 'center' }}>
                    <strong style={{ fontSize: '18px', display: 'block', color: '#c084fc' }}>
                      <CountUp end={colleges.length || 190} suffix="+" />
                    </strong>
                    <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>Universities</span>
                  </div>
                  <div style={{ background: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.04)', padding: '10px', borderRadius: '10px', textAlign: 'center' }}>
                    <strong style={{ fontSize: '18px', display: 'block', color: '#06b6d4' }}>
                      <CountUp end={(colleges.length * 3) || 570} suffix="+" />
                    </strong>
                    <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>Streams</span>
                  </div>
                  <div style={{ background: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.04)', padding: '10px', borderRadius: '10px', textAlign: 'center' }}>
                    <strong style={{ fontSize: '18px', display: 'block', color: '#ec4899' }}>
                      <CountUp end={10000} suffix="+" />
                    </strong>
                    <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>Daily Users</span>
                  </div>
                  <div style={{ background: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.04)', padding: '10px', borderRadius: '10px', textAlign: 'center' }}>
                    <strong style={{ fontSize: '18px', display: 'block', color: '#10b981' }}>
                      <CountUp end={28} suffix="+" />
                    </strong>
                    <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>States</span>
                  </div>
                </div>
              ) : (
                <div style={{ height: '110px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Summoning database statistics...</span>
                </div>
              )}
            </TiltWrapper>
          </div>

        </div>
      </div>

    </div>
  );
}
