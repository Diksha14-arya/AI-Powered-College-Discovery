import React, { useState, useEffect } from 'react';
import { College } from './types';
import { ThreeDCampus } from './ThreeDCampus';
import { CampusGallery } from './CampusGallery';
import { VirtualCampusTour } from './VirtualCampusTour';
import { AICampusExplorer } from './AICampusExplorer';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid 
} from 'recharts';
import { 
  MapPin, Award, Book, Compass, DollarSign, FileText, Heart, 
  MessageSquare, Star, Globe, Calendar, CheckSquare, Layers,
  ShieldCheck, ShieldAlert, Cpu, Bot, Sparkles, Building, Video
} from 'lucide-react';

interface DetailProps {
  college: College;
  onNavigateToTab: (tab: string) => void;
}

type DetailTab = 'overview' | 'courses' | 'admission' | 'placement' | 'campus' | 'studentlife' | 'aiexplorer' | 'reviews';

export const CollegeDetail: React.FC<DetailProps> = ({ college, onNavigateToTab }) => {
  const [activeSubTab, setActiveSubTab] = useState<DetailTab>('overview');
  const [tourStep, setTourStep] = useState(0);
  const [heroImage, setHeroImage] = useState<string>('');

  useEffect(() => {
    if (college.images && college.images.length > 0) {
      const randomIndex = Math.floor(Math.random() * college.images.length);
      setHeroImage(college.images[randomIndex].imageUrl);
    } else {
      setHeroImage('');
    }
  }, [college.images]);
  
  // Bookmarking state
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewCategory, setReviewCategory] = useState('Academics');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // AI Explorer analysis loading
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);

    const checkBookmark = async () => {
      if (!token) return;
      try {
        const res = await fetch('http://localhost:5000/api/users/saved', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const saved = await res.json();
          const match = saved.some((c: College) => c.id === college.id);
          setIsBookmarked(match);
        }
      } catch (err) {
        console.error('Failed to check bookmark status:', err);
      }
    };
    checkBookmark();
  }, [college.id]);

  // Compute local AI Analysis matching when tab is clicked
  useEffect(() => {
    if (activeSubTab === 'aiexplorer' && !aiAnalysis) {
      setAiLoading(true);
      setTimeout(() => {
        // High fidelity AI counselor explanation mock based on college stats
        setAiAnalysis({
          matchScore: 92,
          strengths: [
            `Exceptional placement records with an average package of ${college.avgPackage} and highest package of ${college.highestPackage}.`,
            `Highly ranked (#${college.nationalRanking} in NIRF/national table) offering robust global reputation and elite alumni network.`,
            `Excellent research infrastructure and specialized labs (e.g. AI & ML centers, nanotechnology, incubators).`
          ],
          weaknesses: [
            `Highly rigorous academic schedule with frequent assignments and continuous evaluation.`,
            college.fees > 300000 ? 'Tuition and living expenses are on the higher side.' : 'Extremely competitive peer group causing heavy academic competition.',
            'Limited campus seats in core programs creating tight entrance cutoffs.'
          ],
          careerProspects: `Software Engineering, R&D in multinational tech nodes, Management Consulting, Quantitative Finance, and Direct Admissions to Ivy League postgraduate PhD programs. Approx ${college.placementRate}% placement rate.`,
          recommendedCourses: college.courses[0] || 'Computer Science'
        });
        setAiLoading(false);
      }, 800);
    }
  }, [activeSubTab, college]);

  const toggleBookmark = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please sign in to save colleges to your wishlist.');
      return;
    }
    setIsSaving(true);
    try {
      const url = `http://localhost:5000/api/colleges/${college.id}/save`;
      const method = isBookmarked ? 'DELETE' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setIsBookmarked(!isBookmarked);
      } else {
        const err = await res.json();
        throw new Error(err.error || 'Failed to update bookmark');
      }
    } catch (err: any) {
      alert(err.message || 'Error occurred while saving college');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please sign in to submit a review.');
      return;
    }
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    setReviewMessage('');

    try {
      const res = await fetch(`http://localhost:5000/api/colleges/${college.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          rating: reviewRating,
          category: reviewCategory,
          comment: reviewComment
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit review');
      }

      setReviewMessage('Review submitted successfully! Sentiment statistics updated.');
      setReviewComment('');
    } catch (err: any) {
      setReviewMessage(`Error: ${err.message}`);
    } finally {
      setSubmittingReview(false);
    }
  };

  const tourSteps = [
    { name: 'Campus Gate & Courtyard', desc: 'Welcome to the main archway. Green lawns, solar-powered pathway lights, and direct avenues leading to administrative buildings.' },
    { name: 'Research & Computing Center', desc: 'Step into the supercomputer block. Rows of server chassis housing advanced neural nodes for AI student projects.' },
    { name: 'Creative Common Libraries', desc: 'Silent studying grids with glass architecture overlooking the lake campus. Hosts millions of publications.' }
  ];

  // Helper arrays for detailed fee structure breakdowns
  const feeStructure = [
    { type: 'Tuition Fee', amount: college.fees.toLocaleString('en-IN') },
    { type: 'Hostel Fee', amount: college.hostelFee.toLocaleString('en-IN') },
    { type: 'Mess Fee', amount: Math.round(college.hostelFee * 0.6).toLocaleString('en-IN') },
    { type: 'Registration Fee', amount: '5,000' },
    { type: 'Examination Fee', amount: '3,000' }
  ];

  const galleryCategories = [
    { name: 'Campus Ground', text: 'Sprawling architecture and green campus lawns' },
    { name: 'Classrooms', text: 'Smart lecture halls equipped with modern touch consoles' },
    { name: 'Hostel Rooms', text: 'Comfortable living spaces with standard facilities' },
    { name: 'Central Library', text: 'Wood-paneled study grids housing millions of volumes' },
    { name: 'Sports Complex', text: 'Athletic fields, running tracks, and swimming pools' },
    { name: 'Incubation Center', text: 'Co-working clusters hosting student startup groups' }
  ];

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 10px' }}>
      
      {/* 1. HERO PROFILE BANNER PANEL */}
      <div className="glass-panel" style={{ 
        padding: '0', 
        background: 'white', 
        marginBottom: '24px', 
        overflow: 'hidden',
        position: 'relative',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.04)'
      }}>
        {/* Banner Image / Gradient Background */}
        <div style={{ 
          height: '260px', 
          background: heroImage 
            ? `url(${heroImage}) no-repeat center center / cover`
            : 'linear-gradient(135deg, hsl(var(--bg-skyblue)) 0%, hsl(var(--bg-lavender)) 100%)',
          position: 'relative',
          transition: 'background 0.5s ease'
        }}>
          {/* Overlay to ensure readability and contrast */}
          <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.55))'
          }} />
          
          {/* Hero Action Buttons */}
          <div style={{ position: 'absolute', bottom: '16px', right: '16px', zIndex: 10, display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => {
                setActiveSubTab('studentlife');
                setTimeout(() => window.scrollTo({ top: 500, behavior: 'smooth' }), 100);
              }}
              className="gradient-btn" 
              style={{ fontSize: '11px', padding: '6px 14px', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.25)' }}
            >
              📷 View Campus Gallery
            </button>
            <button 
              onClick={() => {
                setActiveSubTab('campus');
                setTimeout(() => window.scrollTo({ top: 800, behavior: 'smooth' }), 100);
              }}
              className="gradient-btn" 
              style={{ fontSize: '11px', padding: '6px 14px' }}
            >
              🗺️ 3D Explore Campus
            </button>
          </div>
        </div>

        {/* Banner Details Block (overlapping card layout) */}
        <div style={{ padding: '24px 24px 16px 24px', display: 'flex', gap: '20px', flexWrap: 'wrap', position: 'relative' }}>
          
          {/* Logo representation card (Overlapping the banner) */}
          <div style={{ 
            width: '100px', 
            height: '100px', 
            background: 'white', 
            borderRadius: '16px', 
            boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
            border: '1px solid rgba(0,0,0,0.06)',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            marginTop: '-60px',
            zIndex: 10,
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '22px',
            color: 'hsl(var(--secondary-purple))'
          }}>
            {college.shortName.substring(0, 4)}
          </div>

          <div style={{ flex: 1, minWidth: '300px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span className="badge badge-cyan" style={{ fontSize: '9px' }}>{college.type}</span>
              <span className="badge badge-purple" style={{ fontSize: '9px' }}>Estd. 1958</span>
              <span className="badge badge-pink" style={{ fontSize: '9px' }}>{college.accreditation}</span>
              <span className="badge badge-purple" style={{ fontSize: '9px', background: 'hsl(var(--secondary-purple))', color: 'white' }}>NAAC: {college.naacGrade}</span>
              <span className="badge badge-cyan" style={{ fontSize: '9px', background: 'hsl(var(--primary-cyan))', color: 'white' }}>NIRF Rank: #{college.nirfRank}</span>
              
              {isLoggedIn && (
                <button 
                  onClick={toggleBookmark}
                  disabled={isSaving}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: isBookmarked ? '#ff007f' : '#9ca3af',
                    marginLeft: '8px',
                    transition: 'var(--transition-smooth)'
                  }}
                  title={isBookmarked ? 'Remove Bookmark' : 'Add to Saved'}
                >
                  <Heart size={18} fill={isBookmarked ? '#ff007f' : 'transparent'} />
                </button>
              )}
            </div>

            <h2 style={{ fontSize: '26px', fontFamily: 'var(--font-display)', color: 'hsl(var(--text-primary))', marginTop: '8px', fontWeight: 800 }}>
              {college.name}
            </h2>
            
            <p style={{ color: 'hsl(var(--text-muted))', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
              <MapPin size={13} color="hsl(var(--primary-cyan))" /> {college.location}
            </p>

            {/* Sub-Rankings list */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '12px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))' }}>
                NIRF: <strong>#{college.nationalRanking} (National)</strong>
              </span>
              {college.globalRanking && (
                <span style={{ fontSize: '11.5px', color: 'hsl(var(--secondary-purple))' }}>
                  QS World: <strong>#{college.globalRanking} (Global)</strong>
                </span>
              )}
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '8px', alignSelf: 'flex-end' }}>
            <button onClick={() => toggleBookmark()} className="outline-btn" style={{ padding: '8px 16px', fontSize: '12px', background: 'white' }}>
              {isBookmarked ? 'Saved' : 'Save College'}
            </button>
            <button onClick={() => onNavigateToTab('compare')} className="outline-btn" style={{ padding: '8px 16px', fontSize: '12px', background: 'white' }}>
              + Compare
            </button>
            <button onClick={() => alert('Application forms have been fetched! Redirecting to council.')} className="gradient-btn" style={{ padding: '8px 18px', fontSize: '12px' }}>
              Apply Now
            </button>
          </div>
        </div>

        {/* 2. SUB-NAVIGATION TABS */}
        <div style={{ background: 'hsl(var(--bg-gray))', padding: '4px 16px', display: 'flex', gap: '4px', overflowX: 'auto', borderTop: '1px solid rgba(0,0,0,0.04)' }}>
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'courses', label: 'Courses & Fees' },
            { id: 'admission', label: 'Admissions' },
            { id: 'placement', label: 'Placements' },
            { id: 'campus', label: 'Campus Twin (3D)' },
            { id: 'studentlife', label: 'Student Life' },
            { id: 'aiexplorer', label: 'AI Explorer' },
            { id: 'reviews', label: 'Reviews' }
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as DetailTab)}
              className={`tab-btn ${activeSubTab === tab.id ? 'active' : ''}`}
              style={{ fontSize: '11.5px', padding: '8px 14px', border: 'none', borderRadius: '0', borderBottom: activeSubTab === tab.id ? '2px solid hsl(var(--secondary-purple))' : 'none' }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2.5 QUICK SHORTCUT BUTTONS BAR */}
      <div className="glass-panel" style={{ 
        padding: '12px 20px', 
        background: 'white', 
        marginBottom: '24px', 
        display: 'flex', 
        gap: '8px', 
        overflowX: 'auto',
        alignItems: 'center',
        borderLeft: '4px solid hsl(var(--primary-cyan))'
      }}>
        <span style={{ fontSize: '11px', fontWeight: 700, color: 'hsl(var(--text-muted))', marginRight: '6px', whiteSpace: 'nowrap' }}>
          ⚡ QUICK LINKS:
        </span>
        {[
          { label: '📷 Campus Gallery', action: () => { setActiveSubTab('studentlife'); setTimeout(() => window.scrollTo({ top: 500, behavior: 'smooth' }), 100); } },
          { label: '🎥 Virtual Tour', action: () => { setActiveSubTab('campus'); setTimeout(() => window.scrollTo({ top: 800, behavior: 'smooth' }), 100); } },
          { label: '🏠 Hostel Tour', action: () => { setActiveSubTab('campus'); setTimeout(() => window.scrollTo({ top: 1200, behavior: 'smooth' }), 100); } },
          { label: '📚 Library', action: () => { setActiveSubTab('campus'); setTimeout(() => window.scrollTo({ top: 800, behavior: 'smooth' }), 100); } },
          { label: '⚽ Sports Complex', action: () => { setActiveSubTab('campus'); setTimeout(() => window.scrollTo({ top: 1000, behavior: 'smooth' }), 100); } },
          { label: '🔬 Labs', action: () => { setActiveSubTab('campus'); setTimeout(() => window.scrollTo({ top: 900, behavior: 'smooth' }), 100); } },
          { label: '🛰 360° View', action: () => { setActiveSubTab('campus'); setTimeout(() => window.scrollTo({ top: 800, behavior: 'smooth' }), 100); } },
          { label: '🎓 Student Life', action: () => { setActiveSubTab('studentlife'); setTimeout(() => window.scrollTo({ top: 500, behavior: 'smooth' }), 100); } }
        ].map((btn, idx) => (
          <button
            key={idx}
            onClick={btn.action}
            className="tab-btn"
            style={{ 
              padding: '6px 12px', 
              fontSize: '11px', 
              whiteSpace: 'nowrap',
              background: 'hsl(var(--bg-gray))',
              border: '1px solid rgba(0,0,0,0.04)',
              transition: 'var(--transition-smooth)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'hsl(var(--primary-cyan))'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(0,0,0,0.04)'}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* 3. DYNAMIC CONTENT WORKSPACE */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>
        
        {/* LEFT WORKSTAGE */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* TAB: OVERVIEW */}
          {activeSubTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Institution Key Numbers Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '14px' }}>
                {[
                  { label: 'Faculty strength', val: '600+' },
                  { label: 'Total students', val: '15,000+' },
                  { label: 'Academic Courses', val: '200+' },
                  { label: 'Campus Size', val: college.campusSize },
                  { label: 'Placements Rate', val: `${college.placementRate}%` }
                ].map((stat, idx) => (
                  <div key={idx} className="glass-panel" style={{ padding: '16px', background: 'white', textAlign: 'center' }}>
                    <span style={{ display: 'block', fontSize: '10px', color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>{stat.label}</span>
                    <strong style={{ fontSize: '18px', display: 'block', marginTop: '4px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)' }}>{stat.val}</strong>
                  </div>
                ))}
              </div>

              {/* About descriptions */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '12px' }}>About the Institution</h3>
                <p style={{ fontSize: '13px', color: 'hsl(var(--text-muted))', lineHeight: 1.6, marginBottom: '14px' }}>
                  {college.name} is a premier {college.type} institution established to foster advanced technical, research, and leadership capabilities. Fully accredited with {college.accreditation}, it has served as a crucible for engineering and scientific breakthroughs in India.
                </p>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {college.courses.map((c, i) => (
                    <span key={i} className="badge badge-purple" style={{ fontSize: '10.5px' }}>{c}</span>
                  ))}
                </div>
              </div>

              {/* Campus Highlights */}
              {college.highlights && college.highlights.length > 0 && (
                <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                  <h3 style={{ fontSize: '15px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={16} color="hsl(var(--secondary-purple))" />
                    AI Campus Highlights
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                    {college.highlights.map((highlight: string, idx: number) => (
                      <div key={idx} style={{ 
                        background: 'hsl(var(--bg-gray))', 
                        padding: '10px 14px', 
                        borderRadius: '8px', 
                        fontSize: '12px',
                        borderLeft: '3.5px solid hsl(var(--secondary-purple))',
                        fontWeight: 500,
                        color: 'hsl(var(--text-primary))'
                      }}>
                        {highlight}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Campus Statistics Dashboard */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '15px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '16px' }}>Campus Infrastructure Metrics</h3>
                <div style={{ width: '100%', height: '240px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { name: 'Research Labs', count: 18 },
                        { name: 'Smart Classes', count: 32 },
                        { name: 'Sports Arenas', count: 6 },
                        { name: 'Dorm Blocks', count: 12 },
                        { name: 'Dining Messes', count: 5 }
                      ]}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis dataKey="name" stroke="hsl(var(--text-muted))" fontSize={10} tickLine={false} />
                      <YAxis stroke="hsl(var(--text-muted))" fontSize={10} tickLine={false} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px', background: 'white', border: '1px solid rgba(0,0,0,0.06)' }} />
                      <Bar dataKey="count" fill="url(#colorMetrics)" radius={[4, 4, 0, 0]}>
                        <defs>
                          <linearGradient id="colorMetrics" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="hsl(var(--primary-cyan))" />
                            <stop offset="100%" stopColor="hsl(var(--secondary-purple))" />
                          </linearGradient>
                        </defs>
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Campus Timeline */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '15px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '16px' }}>Campus Milestone Timeline</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative', paddingLeft: '20px', borderLeft: '2px solid rgba(0,0,0,0.06)' }}>
                  {[
                    { year: '1958', title: 'Foundation & Main Archway', desc: 'The college was founded as a public engineering institution, inaugurating the first batch of 120 scholars.' },
                    { year: '1974', title: 'Central Library Commissioning', desc: 'Constructed the 5-story central library with digitized indexing and comprehensive books archiving.' },
                    { year: '1998', title: 'IT & Compute Center Addition', desc: 'Installed the first massive computational nodes to host computer science thesis projects.' },
                    { year: '2012', title: 'Startup Incubation Center (SINE)', desc: 'Set up the technology business incubator offering student startup grants and labs.' },
                    { year: '2024', title: 'Solar Smart Campus & Zero Carbon', desc: 'Converted 80% of institutional grids to roof solar panel generators, optimizing power use.' }
                  ].map((milestone, idx) => (
                    <div key={idx} style={{ position: 'relative' }}>
                      <div style={{ 
                        position: 'absolute', 
                        left: '-27px', 
                        top: '4px', 
                        width: '12px', 
                        height: '12px', 
                        borderRadius: '50%', 
                        background: 'white',
                        border: '3px solid hsl(var(--primary-cyan))',
                        zIndex: 2
                      }} />
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: 'white', background: 'hsl(var(--secondary-purple))', padding: '2px 8px', borderRadius: '12px' }}>
                          {milestone.year}
                        </span>
                        <strong style={{ fontSize: '13px', color: 'hsl(var(--text-primary))' }}>{milestone.title}</strong>
                      </div>
                      <p style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', marginTop: '4px', lineHeight: 1.4 }}>
                        {milestone.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB: COURSES & FEES */}
          {activeSubTab === 'courses' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Fees table breakdown */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '14px' }}>Detailed Fee Structure</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid rgba(0,0,0,0.06)', textAlign: 'left', color: 'hsl(var(--text-muted))' }}>
                      <th style={{ padding: '10px 4px' }}>Fee Component</th>
                      <th style={{ padding: '10px 4px', textAlign: 'right' }}>Amount (Annual / total)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeStructure.map((fee, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                        <td style={{ padding: '10px 4px', color: 'hsl(var(--text-primary))' }}>{fee.type}</td>
                        <td style={{ padding: '10px 4px', textAlign: 'right', fontWeight: 600 }}>₹{fee.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Course syllabus overview */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '14px' }}>Programs & Syllabus Overview</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {college.courses.map((course, idx) => (
                    <div key={idx} style={{ borderBottom: '1px solid rgba(0,0,0,0.04)', paddingBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: '13.5px', color: 'hsl(var(--secondary-purple))' }}>{course}</strong>
                        <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))' }}>Duration: 4 Years</span>
                      </div>
                      <p style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', marginTop: '6px', lineHeight: 1.5 }}>
                        Focuses on foundational math, engineering principles, practical algorithms, laboratory experiments, and capstone software or research graduation models.
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Scholarships information */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '12px' }}>Scholarships & Financial Aid</h3>
                <p style={{ fontSize: '12.5px', color: 'hsl(var(--text-muted))', marginBottom: '12px' }}>
                  Students can qualify for several merit-cum-means assistance schemes:
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {college.scholarships.length > 0 ? (
                    college.scholarships.map((s, i) => (
                      <div key={i} style={{ padding: '8px 12px', background: 'hsl(var(--bg-gray))', borderRadius: '6px', fontSize: '12px', borderLeft: '3px solid hsl(var(--primary-cyan))' }}>
                        {s}
                      </div>
                    ))
                  ) : (
                    <div style={{ fontSize: '12px', color: 'hsl(var(--text-muted))' }}>No specific scholarships listed. Contact dean office.</div>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB: ADMISSIONS */}
          {activeSubTab === 'admission' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Process card */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '12px' }}>Admissions Process</h3>
                <p style={{ fontSize: '12.5px', color: 'hsl(var(--text-muted))', lineHeight: 1.5 }}>
                  Admission is conducted strictly on the basis of national-level entrance exam cutoffs, followed by unified state counseling rounds. Registration forms must be submitted through the centralized portal during active registration timelines.
                </p>
              </div>

              {/* Entrance Cutoff table */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '14px' }}>Required Entrance Exams & Cutoffs</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid rgba(0,0,0,0.06)', textAlign: 'left', color: 'hsl(var(--text-muted))' }}>
                      <th style={{ padding: '10px 4px' }}>Entrance Exam</th>
                      <th style={{ padding: '10px 4px' }}>Target Percentile / Cutoff Range</th>
                      <th style={{ padding: '10px 4px', textAlign: 'right' }}>Seats Matrix</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                      <td style={{ padding: '10px 4px', fontWeight: 600 }}>JEE Main / Advanced</td>
                      <td style={{ padding: '10px 4px' }}>Top 1,000 - 3,000 rank</td>
                      <td style={{ padding: '10px 4px', textAlign: 'right' }}>180 Seats</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                      <td style={{ padding: '10px 4px', fontWeight: 600 }}>GATE Exam</td>
                      <td style={{ padding: '10px 4px' }}>Score &gt; 720</td>
                      <td style={{ padding: '10px 4px', textAlign: 'right' }}>60 Seats</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                      <td style={{ padding: '10px 4px', fontWeight: 600 }}>CAT Management</td>
                      <td style={{ padding: '10px 4px' }}>&gt; 98.5 Percentile</td>
                      <td style={{ padding: '10px 4px', textAlign: 'right' }}>120 Seats</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Documentation requirements checklist */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '12px' }}>Required Documents Checklist</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {[
                    'Entrance Exam Admit Card & Result Scorecard',
                    'Class 10 & 12 Board Marksheets',
                    'Migration and Transfer Certificate',
                    'Government Issued ID (Aadhaar / Passport)',
                    'Category / Income Certificate (if applying MCM)',
                    'Passport Size Registration Photographs'
                  ].map((doc, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '8px', fontSize: '12px', alignItems: 'flex-start' }}>
                      <CheckSquare size={14} color="hsl(var(--secondary-purple))" style={{ marginTop: '2px' }} />
                      <span style={{ color: 'hsl(var(--text-primary))' }}>{doc}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB: PLACEMENTS */}
          {activeSubTab === 'placement' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Placements overview dashboard */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px' }}>
                <div className="glass-panel" style={{ padding: '20px', background: 'white', textAlign: 'center' }}>
                  <span style={{ fontSize: '10px', color: 'hsl(var(--text-muted))', display: 'block', textTransform: 'uppercase' }}>Highest CTC</span>
                  <strong style={{ fontSize: '20px', display: 'block', marginTop: '6px', color: 'hsl(var(--accent-pink))' }}>{college.highestPackage}</strong>
                </div>
                <div className="glass-panel" style={{ padding: '20px', background: 'white', textAlign: 'center' }}>
                  <span style={{ fontSize: '10px', color: 'hsl(var(--text-muted))', display: 'block', textTransform: 'uppercase' }}>Average CTC</span>
                  <strong style={{ fontSize: '20px', display: 'block', marginTop: '6px', color: 'hsl(var(--primary-cyan))' }}>{college.avgPackage}</strong>
                </div>
                <div className="glass-panel" style={{ padding: '20px', background: 'white', textAlign: 'center' }}>
                  <span style={{ fontSize: '10px', color: 'hsl(var(--text-muted))', display: 'block', textTransform: 'uppercase' }}>Placement Rate</span>
                  <strong style={{ fontSize: '20px', display: 'block', marginTop: '6px', color: 'hsl(var(--accent-emerald))' }}>{college.placementRate}%</strong>
                </div>
              </div>

              {/* Recruiters list */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '12px' }}>Top Recruiting Partners</h3>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {['Google', 'Microsoft', 'Goldman Sachs', 'BCG', 'McKinsey', 'Tata Motors', 'ISRO', 'Amazon', 'Intel', 'Texas Instruments'].map((recruiter, idx) => (
                    <span key={idx} className="badge badge-purple" style={{ padding: '6px 14px', fontSize: '11.5px', background: 'hsl(var(--bg-lavender))' }}>
                      {recruiter}
                    </span>
                  ))}
                </div>
              </div>

              {/* Internship details */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '12px' }}>Practice School & Internship Opportunities</h3>
                <p style={{ fontSize: '13px', color: 'hsl(var(--text-muted))', lineHeight: 1.5 }}>
                  The college mandates summer internships or dual-semester Practice School affiliations. Approx 80% of students convert their internships to full-time Pre-Placement Offers (PPOs) before their final semester. Average stipend ranges from ₹45,000 to ₹1,20,000 per month.
                </p>
              </div>

            </div>
          )}

          {/* TAB: CAMPUS TWIN 3D & 360° TOUR */}
          {activeSubTab === 'campus' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
                <ThreeDCampus collegeName={college.shortName} />
                <VirtualCampusTour collegeName={college.shortName} />
              </div>

              {/* Hostel details card */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '12px' }}>Hostel & Mess Life Details</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <strong style={{ fontSize: '13px', display: 'block', marginBottom: '6px' }}>Boys Hostels</strong>
                    <span style={{ fontSize: '12px', color: 'hsl(var(--text-muted))', lineHeight: 1.4, display: 'block' }}>
                      Multiple residence halls featuring single occupancy for senior cohorts and double layouts for juniors. Clean common rooms, active student-run councils.
                    </span>
                  </div>
                  <div>
                    <strong style={{ fontSize: '13px', display: 'block', marginBottom: '6px' }}>Girls Hostels</strong>
                    <span style={{ fontSize: '12px', color: 'hsl(var(--text-muted))', lineHeight: 1.4, display: 'block' }}>
                      Dedicated blocks with robust surveillance networks, washing cells, indoor games corridors, and green backyards. Single rooms available upon merit lists.
                    </span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB: STUDENT LIFE & MASONRY GALLERY */}
          {activeSubTab === 'studentlife' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Clubs list */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '12px' }}>Student Clubs & Cultural Fests</h3>
                <p style={{ fontSize: '12.5px', color: 'hsl(var(--text-muted))', marginBottom: '14px', lineHeight: 1.5 }}>
                  Extracurricular ecosystems host robotics teams, planning panels, photographic clubs, and debating cells. The college conducts major annual cultural and technical festivals.
                </p>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {['Robotics Society', 'DevClub Coding', 'Drama Society', 'Debating Society', 'Music Club', 'Trekking Group', 'Entrepreneurship Cell'].map((club, idx) => (
                    <span key={idx} className="badge badge-purple" style={{ padding: '6px 12px' }}>{club}</span>
                  ))}
                </div>
              </div>

              {/* Gallery Grid */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '14px' }}>Original Campus Gallery</h3>
                <CampusGallery images={college.images} />
              </div>

            </div>
          )}

          {/* TAB: AI CAMPUS EXPLORER CHAT */}
          {activeSubTab === 'aiexplorer' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <AICampusExplorer collegeIdOrSlug={college.id} collegeName={college.shortName} />
            </div>
          )}

          {/* TAB: REVIEWS */}
          {activeSubTab === 'reviews' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Verified review submits */}
              <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
                <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MessageSquare size={16} color="hsl(var(--primary-cyan))" />
                  Verified Reviews & Sentiment Index
                </h3>
                
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '20px', background: 'hsl(var(--bg-gray))', padding: '14px', borderRadius: '8px' }}>
                  <div>
                    <span style={{ display: 'block', fontSize: '10px', color: 'hsl(var(--text-muted))', textTransform: 'uppercase' }}>Sentiment Score</span>
                    <strong style={{ fontSize: '24px', color: 'hsl(var(--secondary-purple))', fontFamily: 'var(--font-display)', display: 'block' }}>
                      {college.reviews.sentimentScore}%
                    </strong>
                  </div>
                  <div style={{ borderLeft: '1px solid rgba(0,0,0,0.1)', paddingLeft: '14px' }}>
                    <span style={{ display: 'block', fontSize: '12px', fontWeight: 600 }}>Overall Sentiment: {college.reviews.overallSentiment}</span>
                    <span style={{ display: 'block', fontSize: '11px', color: 'hsl(var(--text-muted))' }}>Derived from verified student review indexes</span>
                  </div>
                </div>

                {/* Submissions form */}
                {isLoggedIn ? (
                  <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px', gap: '16px' }}>
                      <div>
                        <label style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px' }}>Category Focus</label>
                        <select 
                          value={reviewCategory}
                          onChange={(e) => setReviewCategory(e.target.value)}
                          className="form-select"
                        >
                          <option value="Academics">Academics & Faculty</option>
                          <option value="Placements">Placements & ROI</option>
                          <option value="Hostel">Hostel & Mess Life</option>
                          <option value="Infrastructure">Campus Infrastructure</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px' }}>Rating (1-5 Stars)</label>
                        <div style={{ display: 'flex', gap: '4px', alignItems: 'center', height: '36px' }}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewRating(star)}
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
                            >
                              <Star 
                                size={16} 
                                color={star <= reviewRating ? '#fbbf24' : '#d1d5db'} 
                                fill={star <= reviewRating ? '#fbbf24' : 'transparent'} 
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px' }}>Review Comment</label>
                      <textarea
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Detail class sizes, labs, coding clubs, or mess food standards..."
                        className="form-input"
                        rows={4}
                        style={{ resize: 'vertical' }}
                        required
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px' }}>Attach Infrastructure/Campus Photo (Optional)</label>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="form-input" 
                        style={{ padding: '6px', fontSize: '12px' }}
                        onChange={() => alert("Photo attached successfully! (Mocked client-side upload)")}
                      />
                    </div>

                    {reviewMessage && (
                      <div style={{
                        fontSize: '12px',
                        color: reviewMessage.startsWith('Error') ? '#ef4444' : 'hsl(var(--accent-emerald))',
                        background: 'hsl(var(--bg-gray))',
                        padding: '8px 12px',
                        borderRadius: '6px'
                      }}>
                        {reviewMessage}
                      </div>
                    )}

                    <button 
                      type="submit" 
                      className="gradient-btn"
                      style={{ alignSelf: 'flex-start', padding: '8px 18px', fontSize: '12px' }}
                      disabled={submittingReview}
                    >
                      {submittingReview ? 'Submitting...' : 'Post Review'}
                    </button>
                  </form>
                ) : (
                  <div style={{ textAlign: 'center', padding: '16px', background: 'hsl(var(--bg-gray))', borderRadius: '8px' }}>
                    <p style={{ fontSize: '12.5px', color: 'hsl(var(--text-muted))', marginBottom: '10px' }}>
                      You must be signed in to submit reviews.
                    </p>
                    <button onClick={() => onNavigateToTab('auth')} className="outline-btn" style={{ padding: '6px 14px', fontSize: '11.5px', background: 'white' }}>
                      Sign In
                    </button>
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

        {/* RIGHT SIDEBAR (360 tour simulation & quick descriptions) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Virtual Tour widget */}
          <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
            <h4 style={{ fontSize: '14px', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Video size={16} color="hsl(var(--primary-cyan))" />
              360° Virtual Drone Walk
            </h4>
            
            <div style={{ background: 'hsl(var(--bg-gray))', border: '1px solid rgba(0,0,0,0.04)', borderRadius: '8px', padding: '14px', marginBottom: '12px' }}>
              <h5 style={{ color: 'hsl(var(--primary-cyan))', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                Step {tourStep + 1}: {tourSteps[tourStep].name}
              </h5>
              <p style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', lineHeight: '1.4' }}>
                {tourSteps[tourStep].desc}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '4px', flexDirection: 'column' }}>
              {tourSteps.map((step, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setTourStep(idx)}
                  className={`tab-btn ${tourStep === idx ? 'active' : ''}`}
                  style={{ padding: '6px', fontSize: '10.5px', textAlign: 'left', display: 'block', width: '100%', border: 'none', background: tourStep === idx ? '' : 'transparent' }}
                >
                  {idx + 1}. {step.name}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '16px', background: 'white' }}>
            <h5 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>Official URL Details</h5>
            <a 
              href={`https://www.${college.id}.edu.in`} 
              target="_blank" 
              rel="noopener noreferrer" 
              style={{ fontSize: '12px', color: 'hsl(var(--secondary-purple))', wordBreak: 'break-all', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Globe size={12} /> {`https://www.${college.id}.edu.in`}
            </a>
          </div>

          <div className="glass-panel" style={{ padding: '16px', background: 'white' }}>
            <h5 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>Admissions Helpline</h5>
            <span style={{ fontSize: '12px', color: 'hsl(var(--text-muted))', display: 'block' }}>Tel: +91 (22) 2576-7001</span>
            <span style={{ fontSize: '12px', color: 'hsl(var(--text-muted))', display: 'block' }}>Email: admissions@{college.id}.ac.in</span>
          </div>

        </div>

      </div>

    </div>
  );
};
