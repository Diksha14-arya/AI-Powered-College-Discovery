"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { College } from '../components/types';
import { 
  Globe, Compass, Award, Search, CheckCircle, 
  ArrowRight, GraduationCap, Building, ShieldCheck, Zap
} from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [colleges, setColleges] = useState<College[]>([]);
  
  // Home Page Rank Predictor Local State
  const [homeExam, setHomeExam] = useState('JEE Main');
  const [homePercentile, setHomePercentile] = useState('95');
  const [homeCategory, setHomeCategory] = useState('General');
  const [homePrediction, setHomePrediction] = useState<{ rank: string; colleges: { name: string; chance: string; slug: string }[] } | null>(null);

  // Load colleges for home displays
  useEffect(() => {
    fetch('http://localhost:5000/api/colleges')
      .then(res => res.json())
      .then(data => {
        setColleges(data);
      })
      .catch(err => console.error('Failed to load colleges on home:', err));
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
    { name: 'IIT Bombay', slug: 'iit-bombay', logoText: 'IITB', color: '#EFEFEF' },
    { name: 'IIT Delhi', slug: 'iit-delhi', logoText: 'IITD', color: '#E5E5E5' },
    { name: 'IISc Bangalore', slug: 'iisc-bangalore', logoText: 'IISc', color: '#EBEBEB' },
    { name: 'BITS Pilani', slug: 'bits-pilani', logoText: 'BITS', color: '#F0F0F0' },
    { name: 'IIM Ahmedabad', slug: 'iim-ahmedabad', logoText: 'IIMA', color: '#EAEAEA' },
    { name: 'JNU Delhi', slug: 'jnu-delhi', logoText: 'JNU', color: '#F4F4F4' },
    { name: 'AIIMS Delhi', slug: 'aiims-delhi', logoText: 'AIIMS', color: '#ECECEC' },
    { name: 'NIT Trichy', slug: 'nit-trichy', logoText: 'NITT', color: '#E1E1E1' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
      
      {/* ─── PHASE 4: STUNNING BLACK-AND-WHITE LANDING HERO SECTION ─── */}
      <section style={{
        background: 'linear-gradient(to bottom, #111111 0%, #000000 100%)',
        color: '#FFFFFF',
        borderRadius: '16px',
        padding: '60px 40px',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)'
      }}>
        {/* Signature Animation: Animated Grid Lines in Background */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: 0.12,
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)',
          backgroundSize: '30px 30px',
          pointerEvents: 'none'
        }} />

        {/* Floating animated glowing SVG path */}
        <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          <path 
            d="M -100 200 Q 300 50 700 250 T 1500 100" 
            fill="none" 
            stroke="rgba(255,255,255,0.25)" 
            strokeWidth="2" 
            strokeDasharray="10 15"
            style={{ animation: 'dash 30s linear infinite' }}
          />
        </svg>

        <div style={{ position: 'relative', zIndex: 10, maxWidth: '780px', margin: '0 auto', textAlign: 'center' }}>
          <span style={{
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.25em',
            color: '#A3A3A3',
            background: 'rgba(255,255,255,0.08)',
            padding: '6px 14px',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.15)',
            display: 'inline-block',
            marginBottom: '20px'
          }}>
            Next-Generation Admissions Platform
          </span>

          <h1 style={{
            fontSize: '64px',
            fontFamily: 'var(--font-display)',
            fontWeight: 900,
            letterSpacing: '-0.04em',
            lineHeight: 0.95,
            color: '#FFFFFF',
            marginBottom: '16px'
          }}>
            COLLEGECOMPASS
          </h1>

          <p style={{
            fontSize: '16px',
            color: '#D4D4D4',
            lineHeight: 1.5,
            marginBottom: '32px',
            maxWidth: '560px',
            margin: '0 auto 32px auto'
          }}>
            Discover, evaluate, and choose top Indian universities with virtual 3D twins, data-driven cutoff forecasters, and automated career counseling.
          </p>

          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button 
              onClick={() => {
                const el = document.getElementById('discovery-console');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{
                background: '#FFFFFF',
                color: '#000000',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '13.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#E5E5E5'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#FFFFFF'}
            >
              Explore Dashboard Console <ArrowRight size={15} />
            </button>
            
            <button 
              onClick={() => router.push('/globe')}
              style={{
                background: 'transparent',
                color: '#FFFFFF',
                border: '2px solid rgba(255,255,255,0.2)',
                padding: '10px 22px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '13.5px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#FFFFFF';
                e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
                e.currentTarget.style.background = 'transparent';
              }}
            >
              Explore 3D Globe
            </button>
          </div>
        </div>

        {/* Feature badges row */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '30px',
          marginTop: '50px',
          flexWrap: 'wrap',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          paddingTop: '30px',
          zIndex: 10,
          position: 'relative'
        }}>
          {[
            { label: '3D Campus twins', val: 'Interactive mapping' },
            { label: 'Cutoffs forecaster', val: 'Past database driven' },
            { label: 'Threaded Q&A', val: 'Direct senior advice' }
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={14} color="#A3A3A3" />
              <div>
                <span style={{ display: 'block', fontSize: '11px', color: '#E5E5E5', fontWeight: 600 }}>{item.label}</span>
                <span style={{ fontSize: '9.5px', color: '#A3A3A3' }}>{item.val}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── PRIMARY WORKSPACE / DISCOVERY CONSOLE ─── */}
      <div id="discovery-console" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        
        {/* SECTION: Top University quick links */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'hsl(var(--text-primary))' }}>
              Featured Institutions & Digital Twins
            </h3>
            <button onClick={() => router.push('/colleges')} style={{ background: 'transparent', border: 'none', color: 'hsl(var(--secondary-purple))', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}>
              All 190+ Directory
            </button>
          </div>
          
          <div style={{ display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '10px', scrollbarWidth: 'thin' }}>
            {topCollegesLogos.map((item, idx) => (
              <div 
                key={idx} 
                onClick={() => router.push(`/college/${item.slug}`)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', minWidth: '90px', cursor: 'pointer' }}
              >
                <div 
                  style={{ 
                    width: '64px', 
                    height: '64px', 
                    borderRadius: '50%', 
                    background: item.color, 
                    border: '1px solid rgba(0,0,0,0.06)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    boxShadow: '0 4px 10px rgba(0,0,0,0.03)', 
                    transition: 'var(--transition-smooth)' 
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.08) translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1) translateY(0px)';
                    e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.03)';
                  }}
                >
                  <strong style={{ fontSize: '12px', color: '#111111', fontFamily: 'var(--font-display)', fontWeight: 800 }}>{item.logoText}</strong>
                </div>
                <span style={{ fontSize: '11px', color: 'hsl(var(--text-primary))', fontWeight: 500, textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '85px' }}>
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 3 COLUMN DASHBOARD GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          
          {/* COLUMN 1 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Explore in 3D Card */}
            <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
              <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '10px' }}>Explore in 3D</h3>
              <p style={{ fontSize: '12px', color: 'hsl(var(--text-muted))', marginBottom: '14px', lineHeight: 1.4 }}>
                Launch the immersive, fully rotatable 3D globe to navigate global universities and inspect digital twin campus facilities.
              </p>
              <div style={{ background: 'linear-gradient(to right, #f4f4f5, #e4e4e7)', height: '100px', borderRadius: '8px', marginBottom: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Globe size={32} color="#000" className="animate-spin-slow" />
              </div>
              <button onClick={() => router.push('/globe')} className="gradient-btn" style={{ width: '100%', padding: '10px', fontSize: '12px' }}>
                Launch 3D Tour
              </button>
            </div>

            {/* Popular Courses */}
            <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
              <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '12px' }}>Popular Courses</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {[
                  { title: 'B.Tech', desc: 'Engineering (4 Yrs)', bg: '#f4f4f5', course: 'B.Tech' },
                  { title: 'MBA', desc: 'Management (2 Yrs)', bg: '#e4e4e7', course: 'MBA' },
                  { title: 'B.Sc Research', desc: 'Sciences (3-4 Yrs)', bg: '#f4f4f5', course: 'B.Sc' },
                  { title: 'MBBS', desc: 'Medical (5.5 Yrs)', bg: '#e4e4e7', course: 'MBBS' },
                  { title: 'B.Des', desc: 'Design (4 Yrs)', bg: '#f4f4f5', course: 'B.Des' },
                  { title: 'B.A. LLB', desc: 'Law (5 Yrs)', bg: '#e4e4e7', course: 'LLB' }
                ].map((course, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => router.push(`/colleges?course=${encodeURIComponent(course.course)}`)}
                    style={{ background: course.bg, padding: '12px', borderRadius: '8px', cursor: 'pointer', transition: 'var(--transition-smooth)' }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
                  >
                    <strong style={{ fontSize: '13px', display: 'block', color: '#111111' }}>{course.title}</strong>
                    <span style={{ fontSize: '10.5px', color: 'hsl(var(--text-muted))' }}>{course.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* COLUMN 2 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Why CollegeCompass checklist */}
            <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
              <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '12px' }}>Platform Capabilities</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  'All Indian Colleges & Universities verified',
                  'Detailed fee structures and hostel data',
                  '3D Campus views and coordinates',
                  'AI-powered recommendations engine',
                  'Authentic user and student reviews',
                  'Predictor tools and scholarship hubs'
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                    <CheckCircle size={14} color="#10b981" />
                    <span style={{ color: 'hsl(var(--text-primary))' }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Recommendation Widget */}
            <div className="glass-panel" style={{ padding: '20px', background: 'white', position: 'relative', overflow: 'hidden' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#f4f4f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Compass size={20} color="#000" />
                </div>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700 }}>AI Recommendation</h4>
                  <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))' }}>Compute your ideal college matches</span>
                </div>
              </div>
              <p style={{ fontSize: '12px', color: 'hsl(var(--text-muted))', marginBottom: '14px', lineHeight: 1.4 }}>
                Enter your budget, career priority, and course preferences to generate personalized rankings driven by placement forecasts.
              </p>
              <button onClick={() => router.push('/recommendation')} className="gradient-btn" style={{ width: '100%', padding: '10px', fontSize: '12px' }}>
                Get Recommendations
              </button>
            </div>
          </div>

          {/* COLUMN 3 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* AI Rank Predictor Widget */}
            <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
              <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '10px' }}>Quick Rank Predictor</h3>
              
              <form onSubmit={handleHomePredict} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '10.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '4px' }}>Select Exam Node</label>
                  <select 
                    value={homeExam} 
                    onChange={(e) => setHomeExam(e.target.value)}
                    className="form-select"
                    style={{ height: '36px', fontSize: '12px', padding: '6px 10px' }}
                  >
                    <option value="JEE Main">JEE Main</option>
                    <option value="JEE Advanced">JEE Advanced</option>
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '10.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '4px' }}>Percentile / Score</label>
                    <input 
                      type="text" 
                      value={homePercentile} 
                      onChange={(e) => setHomePercentile(e.target.value)}
                      placeholder="e.g. 95" 
                      className="form-input"
                      style={{ height: '36px', fontSize: '12px' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '10.5px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '4px' }}>Category</label>
                    <select 
                      value={homeCategory} 
                      onChange={(e) => setHomeCategory(e.target.value)}
                      className="form-select"
                      style={{ height: '36px', fontSize: '12px', padding: '6px 10px' }}
                    >
                      <option value="General">General</option>
                      <option value="OBC">OBC</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="gradient-btn" style={{ padding: '8px', fontSize: '12px', marginTop: '4px' }}>
                  Predict Rank & Colleges
                </button>
              </form>

              {homePrediction && (
                <div style={{ marginTop: '14px', background: 'hsl(var(--bg-gray))', padding: '12px', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.03)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))' }}>Predicted Rank:</span>
                    <strong style={{ fontSize: '12px', color: 'hsl(var(--secondary-purple))' }}>{homePrediction.rank}</strong>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {homePrediction.colleges.map((c, i) => (
                      <div 
                        key={i} 
                        onClick={() => router.push(`/college/${c.slug}`)}
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', borderBottom: '1px solid rgba(0,0,0,0.04)', paddingBottom: '4px', cursor: 'pointer' }}
                      >
                        <span style={{ color: 'hsl(var(--text-primary))', textDecoration: 'underline' }}>{c.name}</span>
                        <span className="badge badge-cyan" style={{ fontSize: '9px', padding: '1px 5px' }}>{c.chance} chance</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Stats Grid */}
            <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
              <h3 style={{ fontSize: '15px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '12px' }}>Quick Stats</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ background: 'hsl(var(--bg-gray))', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                  <strong style={{ fontSize: '16px', display: 'block', color: 'hsl(var(--secondary-purple))' }}>190+</strong>
                  <span style={{ fontSize: '10px', color: 'hsl(var(--text-muted))' }}>Colleges</span>
                </div>
                <div style={{ background: 'hsl(var(--bg-gray))', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                  <strong style={{ fontSize: '16px', display: 'block', color: 'hsl(var(--primary-cyan))' }}>1,100+</strong>
                  <span style={{ fontSize: '10px', color: 'hsl(var(--text-muted))' }}>Courses</span>
                </div>
                <div style={{ background: 'hsl(var(--bg-gray))', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                  <strong style={{ fontSize: '16px', display: 'block', color: 'hsl(var(--accent-pink))' }}>10L+</strong>
                  <span style={{ fontSize: '10px', color: 'hsl(var(--text-muted))' }}>Students</span>
                </div>
                <div style={{ background: 'hsl(var(--bg-gray))', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                  <strong style={{ fontSize: '16px', display: 'block', color: 'hsl(var(--accent-emerald))' }}>28+</strong>
                  <span style={{ fontSize: '10px', color: 'hsl(var(--text-muted))' }}>States</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
