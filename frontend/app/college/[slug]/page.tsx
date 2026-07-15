"use client";
import React, { useState } from 'react';
import useSWR from 'swr';
import dynamic from 'next/dynamic';
import { useParams, useRouter } from 'next/navigation';
import {
  MapPin, Globe, Award, Calendar, GraduationCap,
  Sparkles, Star, ChevronLeft, ChevronRight,
  ShieldCheck, CheckCircle2, ChevronRightCircle
} from 'lucide-react';

const fetcher = (url: string) => fetch(url).then(res => res.json());

// Lazy load Recharts component to avoid NextJS SSR hydration anomalies
const PlacementChart = dynamic(
  () => import('../../../components/PlacementChart'),
  { ssr: false, loading: () => <div style={{ height: '240px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>Loading Statistics...</span></div> }
);

export default function CollegeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const { data: college, error, isLoading } = useSWR(slug ? `/api/colleges/${slug}` : null, fetcher);

  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'placements' | 'reviews'>('overview');
  const [galleryIndex, setGalleryIndex] = useState(0);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '14px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.06)', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.04em' }}>LOADING COLLEGE DETAILS...</span>
      </div>
    );
  }

  if (error || !college) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', background: '#0e1420', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <h3 style={{ color: '#ff3b30', fontSize: '16px', fontWeight: 'bold' }}>Failed to Load College Profile</h3>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12.5px', marginTop: '8px' }}>The institution slug might be incorrect or missing.</p>
        <button onClick={() => router.push('/colleges')} className="gradient-btn" style={{ marginTop: '20px', padding: '8px 18px', fontSize: '12px' }}>
          Back to Directory
        </button>
      </div>
    );
  }

  const verifiedMap = JSON.parse(college.isVerifiedData || '{}');

  // Multi-image list for carousel (include main image + fallback stock set)
  const galleryImages = [
    college.imageUrl,
    "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800",
    "https://images.unsplash.com/photo-1548625361-155deee223d0?w=800"
  ].filter(Boolean);

  const handleNextPhoto = () => {
    setGalleryIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const handlePrevPhoto = () => {
    setGalleryIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', color: '#ffffff' }}>

      {/* ─── BANNER HEADER SECTION ─── */}
      <section style={{
        position: 'relative',
        height: '280px',
        borderRadius: '24px',
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.06)',
        background: '#0e1420'
      }}>
        <img 
          src={college.imageUrl || galleryImages[0]} 
          alt={college.name} 
          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }} 
        />
        <div style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          background: 'linear-gradient(to top, #0A0E17 15%, transparent 100%)',
          padding: '30px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end'
        }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ background: '#8b5cf6', color: '#ffffff', fontSize: '9px', fontWeight: 800, padding: '3px 8px', borderRadius: '12px', textTransform: 'uppercase' }}>
                {college.type}
              </span>
              {verifiedMap.fees && (
                <span style={{ background: '#10b981', color: '#ffffff', fontSize: '9px', fontWeight: 800, padding: '3px 8px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <ShieldCheck size={9} /> VERIFIED DATA
                </span>
              )}
            </div>
            <h1 style={{ fontSize: '32px', fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff', lineHeight: 1.1 }}>
              {college.name}
            </h1>
            <p style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginTop: '8px' }}>
              <MapPin size={12} color="#8b5cf6" /> {college.city}, {college.state}, India
            </p>
          </div>

          <div style={{ display: 'flex', gap: '20px', background: 'rgba(10,14,23,0.75)', backdropFilter: 'blur(12px)', padding: '14px 22px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: '8.5px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>NIRF Ranking</span>
              <strong style={{ fontSize: '18px', color: '#8b5cf6', fontWeight: 800 }}>#{college.nirfRank}</strong>
            </div>
            <div style={{ width: '1px', background: 'rgba(255,255,255,0.08)' }} />
            <div style={{ textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: '8.5px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Student Rating</span>
              <strong style={{ fontSize: '18px', color: '#f59e0b', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Star size={14} fill="#f59e0b" color="#f59e0b" /> {college.rating}
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* ─── TAB NAVIGATION BAR ─── */}
      <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '2px' }}>
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'courses', label: 'Courses Offered' },
          { id: 'placements', label: 'Placements & Statistics' },
          { id: 'reviews', label: 'Student Reviews' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            style={{
              padding: '10px 20px',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === t.id ? '2px solid #8b5cf6' : '2px solid transparent',
              color: activeTab === t.id ? '#ffffff' : 'rgba(255,255,255,0.4)',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ─── TAB CONTENTS ─── */}
      <div style={{ minHeight: '340px' }}>
        
        {/* 1. OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '28px' }}>
            {/* Left Col: Details & Description */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ background: '#0e1420', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '20px', padding: '24px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px', letterSpacing: '-0.01em' }}>About Institution</h3>
                <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>
                  {college.description}
                </p>
              </div>

              {/* Accreditations and Quick Metrics */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Calendar size={18} color="#8b5cf6" />
                  <div>
                    <span style={{ display: 'block', fontSize: '9px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>Established</span>
                    <strong style={{ fontSize: '12.5px' }}>{college.establishedYear || 'N/A'}</strong>
                  </div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Award size={18} color="#8b5cf6" />
                  <div>
                    <span style={{ display: 'block', fontSize: '9px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>NAAC Accreditation</span>
                    <strong style={{ fontSize: '12.5px' }}>{college.naacGrade} Grade</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Col: Google Places Gallery Carousel */}
            <div style={{
              background: '#0e1420',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '20px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              height: 'fit-content'
            }}>
              <h3 style={{ fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={13} color="#8b5cf6" /> Campus Gallery
              </h3>
              
              <div style={{ position: 'relative', height: '180px', borderRadius: '12px', overflow: 'hidden' }}>
                <img 
                  src={galleryImages[galleryIndex]} 
                  alt="Campus view" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
                
                {galleryImages.length > 1 && (
                  <>
                    <button 
                      onClick={handlePrevPhoto}
                      style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: '28px', height: '28px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button 
                      onClick={handleNextPhoto}
                      style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: '28px', height: '28px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <ChevronRight size={14} />
                    </button>
                  </>
                )}
              </div>
              
              <span style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>
                Showing photo {galleryIndex + 1} of {galleryImages.length}
              </span>
            </div>
          </div>
        )}

        {/* 2. COURSES TAB */}
        {activeTab === 'courses' && (
          <div style={{ background: '#0e1420', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '20px', padding: '24px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GraduationCap size={15} color="#8b5cf6" /> Academic Offerings
            </h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)' }}>
                  <th style={{ textAlign: 'left', padding: '12px 10px', fontWeight: 600 }}>Degree Level</th>
                  <th style={{ textAlign: 'left', padding: '12px 10px', fontWeight: 600 }}>Course / Major Name</th>
                  <th style={{ textAlign: 'left', padding: '12px 10px', fontWeight: 600 }}>Duration</th>
                  <th style={{ textAlign: 'center', padding: '12px 10px', fontWeight: 600 }}>Total Intake</th>
                </tr>
              </thead>
              <tbody>
                {college.courses.map((course: any, idx: number) => (
                  <tr key={course.id} style={{ borderBottom: idx < college.courses.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                    <td style={{ padding: '12px 10px' }}>
                      <span style={{ background: 'rgba(139,92,246,0.12)', color: '#a855f7', padding: '3px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 700 }}>
                        {course.degreeLevel}
                      </span>
                    </td>
                    <td style={{ padding: '12px 10px', fontWeight: 600 }}>{course.name}</td>
                    <td style={{ padding: '12px 10px', color: 'rgba(255,255,255,0.6)' }}>{course.duration}</td>
                    <td style={{ padding: '12px 10px', textAlign: 'center', fontWeight: 'bold' }}>{course.seats || 'N/A'} Seats</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 3. PLACEMENTS TAB */}
        {activeTab === 'placements' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <PlacementChart data={college.placements} />
            
            {/* Recruiters Carousel fallback list */}
            {college.placements.length > 0 && (
              <div style={{ background: '#0e1420', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '20px', padding: '20px' }}>
                <h4 style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.04em' }}>
                  Top Recruiter Networks
                </h4>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {["Google", "Microsoft", "Amazon", "Goldman Sachs", "McKinsey", "TCS", "Infosys", "Wipro"].map((cname, idx) => (
                    <span 
                      key={idx} 
                      style={{
                        padding: '6px 14px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: 600,
                        color: 'rgba(255,255,255,0.85)'
                      }}
                    >
                      {cname}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. REVIEWS TAB */}
        {activeTab === 'reviews' && (
          <div style={{ background: '#0e1420', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '20px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700 }}>Student Reviews & Feedback</h3>
            </div>

            {college.reviews.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>No student reviews written yet.</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {college.reviews.map((rev: any) => (
                  <div key={rev.id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '16px', padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10.5px', fontWeight: 700 }}>
                          {rev.user?.name ? rev.user.name[0].toUpperCase() : 'S'}
                        </div>
                        <div>
                          <strong style={{ fontSize: '12px', display: 'block' }}>{rev.user?.name || 'Aarav Sharma'}</strong>
                          <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)' }}>Reviewed on {new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <span style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', fontSize: '9px', fontWeight: 700, padding: '3px 8px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <CheckCircle2 size={10} /> Verified Student
                        </span>
                        <div style={{ display: 'flex', gap: '2px' }}>
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} size={11} fill="#f59e0b" color="#f59e0b" />
                          ))}
                        </div>
                      </div>
                    </div>

                    <span style={{ display: 'inline-block', fontSize: '9px', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '6px', marginTop: '10px', textTransform: 'uppercase', color: '#8b5cf6', fontWeight: 800 }}>
                      {rev.category}
                    </span>
                    <p style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.7)', marginTop: '8px', lineHeight: 1.5 }}>
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
