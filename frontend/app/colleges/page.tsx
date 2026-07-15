"use client";
import React, { useState, useEffect } from 'react';
import useSWR from 'swr';
import { useRouter } from 'next/navigation';
import { Search, Filter, Check, Star, ShieldCheck, ChevronLeft, ChevronRight, Award, Plus, Sparkles, Trash } from 'lucide-react';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function CollegesPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const [degreeLevel, setDegreeLevel] = useState('');
  const [feesMax, setFeesMax] = useState(1500000);
  const [page, setPage] = useState(1);

  // Compare tracking
  const [compareList, setCompareList] = useState<any[]>([]);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Construct API Query URL
  const queryParams = new URLSearchParams();
  queryParams.append('page', page.toString());
  queryParams.append('limit', '8');
  if (debouncedSearch) queryParams.append('search', debouncedSearch);
  if (state) queryParams.append('state', state);
  if (city) queryParams.append('city', city);
  if (type) queryParams.append('type', type);
  if (degreeLevel) queryParams.append('degreeLevel', degreeLevel);
  if (feesMax) queryParams.append('feesMax', feesMax.toString());

  const { data, error, isLoading } = useSWR(`/api/colleges?${queryParams.toString()}`, fetcher);

  const toggleCompare = (college: any) => {
    if (compareList.some(item => item.id === college.id)) {
      setCompareList(compareList.filter(item => item.id !== college.id));
    } else {
      if (compareList.length >= 3) {
        alert("You can compare up to 3 colleges side by side.");
        return;
      }
      setCompareList([...compareList, college]);
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setState('');
    setCity('');
    setType('');
    setDegreeLevel('');
    setFeesMax(1500000);
    setPage(1);
  };

  const handleStartCompare = () => {
    const slugs = compareList.map(c => c.slug).join(',');
    router.push(`/compare?colleges=${slugs}`);
  };

  const colleges = data?.colleges || [];
  const pagination = data?.pagination || { totalPages: 1, total: 0 };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '28px', color: '#ffffff', minHeight: '80vh' }}>
      
      {/* ─── LEFT SIDEBAR FILTER PANEL ─── */}
      <aside style={{
        background: '#0e1420',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '20px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '22px',
        height: 'fit-content'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '0.04em' }}>
            <Filter size={14} color="#8b5cf6" /> FILTER DIRECTORY
          </h2>
          {(state || city || type || degreeLevel || search || feesMax !== 1500000) && (
            <button 
              onClick={handleClearFilters}
              style={{ background: 'transparent', border: 'none', color: '#ff3b30', fontSize: '10px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}
            >
              <Trash size={10} /> Clear
            </button>
          )}
        </div>

        {/* State Select */}
        <div>
          <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.04em' }}>State</label>
          <select 
            value={state}
            onChange={(e) => { setState(e.target.value); setPage(1); }}
            style={selectStyle}
          >
            <option value="">All States</option>
            <option value="Maharashtra">Maharashtra</option>
            <option value="Karnataka">Karnataka</option>
            <option value="Tamil Nadu">Tamil Nadu</option>
            <option value="Delhi">Delhi</option>
            <option value="Uttar Pradesh">Uttar Pradesh</option>
            <option value="West Bengal">West Bengal</option>
          </select>
        </div>

        {/* City Select */}
        <div>
          <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.04em' }}>City</label>
          <select 
            value={city}
            onChange={(e) => { setCity(e.target.value); setPage(1); }}
            style={selectStyle}
          >
            <option value="">All Cities</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Pune">Pune</option>
            <option value="Bangalore">Bangalore</option>
            <option value="Chennai">Chennai</option>
            <option value="Delhi">Delhi</option>
            <option value="Kolkata">Kolkata</option>
            <option value="Hyderabad">Hyderabad</option>
          </select>
        </div>

        {/* College Type (Government / Private / Deemed) */}
        <div>
          <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.04em' }}>Institution Type</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {['Government', 'Private', 'Deemed'].map(t => (
              <button
                key={t}
                onClick={() => { setType(type === t ? '' : t); setPage(1); }}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  background: type === t ? 'rgba(139, 92, 246, 0.18)' : 'rgba(255,255,255,0.03)',
                  border: type === t ? '1px solid rgba(139, 92, 246, 0.4)' : '1px solid rgba(255,255,255,0.06)',
                  color: type === t ? '#ffffff' : 'rgba(255,255,255,0.7)',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s'
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Degree Level */}
        <div>
          <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.04em' }}>Degree Program</label>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {['UG', 'PG', 'PhD'].map(lvl => (
              <button
                key={lvl}
                onClick={() => { setDegreeLevel(degreeLevel === lvl ? '' : lvl); setPage(1); }}
                style={{
                  padding: '6px 10px',
                  borderRadius: '8px',
                  background: degreeLevel === lvl ? '#8b5cf6' : 'rgba(255,255,255,0.04)',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '10.5px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Max Tuition Fees Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <label style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Max Fees</label>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#8b5cf6' }}>₹{(feesMax / 100000).toFixed(1)}L</span>
          </div>
          <input 
            type="range"
            min="20000"
            max="1500000"
            step="20000"
            value={feesMax}
            onChange={(e) => { setFeesMax(parseInt(e.target.value)); setPage(1); }}
            style={{ width: '100%', accentColor: '#8b5cf6' }}
          />
        </div>
      </aside>

      {/* ─── RIGHT SEARCH DIRECTORY GRID ─── */}
      <main style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Top search & statistics panel */}
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center', background: '#0e1420', padding: '12px 20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={14} color="rgba(255,255,255,0.4)" style={{ position: 'absolute', left: '12px', top: '11px' }} />
            <input 
              type="text"
              placeholder="Search by college name or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '10px',
                padding: '8px 12px 8px 36px',
                fontSize: '12.5px',
                color: '#ffffff',
                outline: 'none'
              }}
            />
          </div>
          <span style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.5)' }}>
            Found <strong>{pagination.total}</strong> colleges
          </span>
        </div>

        {/* Live Compare Drawer Sticky Toolbar */}
        {compareList.length > 0 && (
          <div style={{
            background: 'linear-gradient(135deg, #16122c 0%, #0e1420 100%)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            borderRadius: '16px',
            padding: '12px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 8px 32px rgba(139, 92, 246, 0.15)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <Sparkles size={16} color="#c084fc" className="animate-pulse" />
              <span style={{ fontSize: '12.5px', fontWeight: 600 }}>Comparing ({compareList.length}/3 colleges):</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                {compareList.map(c => (
                  <span key={c.id} style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
                    {c.shortName || c.name.slice(0, 10)}
                  </span>
                ))}
              </div>
            </div>
            <button 
              onClick={handleStartCompare}
              className="gradient-btn"
              style={{ padding: '6px 16px', fontSize: '11px', fontWeight: 700 }}
            >
              Compare Side-by-Side
            </button>
          </div>
        )}

        {/* Loading Spinner */}
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
            <div style={{ width: '36px', height: '36px', border: '3px solid rgba(255,255,255,0.06)', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
          </div>
        ) : (
          /* Cards Grid List */
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
            {colleges.map((c: any) => {
              const verifiedMap = JSON.parse(c.isVerifiedData || '{}');
              const isCompareActive = compareList.some(item => item.id === c.id);

              return (
                <div 
                  key={c.id}
                  style={{
                    background: '#0e1420',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: '18px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.3s'
                  }}
                >
                  {/* Photo frame */}
                  <div style={{ height: '140px', position: 'relative' }} onClick={() => router.push(`/college/${c.slug}`)}>
                    <img 
                      src={c.imageUrl || 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600'} 
                      alt={c.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }}
                    />
                    <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '6px' }}>
                      {verifiedMap.fees && (
                        <span style={{ background: '#10b981', color: '#ffffff', fontSize: '9px', fontWeight: 700, padding: '3px 8px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <ShieldCheck size={9} /> Verified Data
                        </span>
                      )}
                      <span style={{ background: 'rgba(0,0,0,0.6)', padding: '3px 8px', borderRadius: '12px', fontSize: '9px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Star size={9} fill="#f59e0b" color="#f59e0b" /> {c.rating}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', color: '#8b5cf6', letterSpacing: '0.04em' }}>
                        {c.type} • {c.city}, {c.state}
                      </span>
                      <h3 
                        onClick={() => router.push(`/college/${c.slug}`)}
                        style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffffff', marginTop: '4px', cursor: 'pointer', lineHeight: 1.3 }}
                      >
                        {c.name}
                      </h3>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', alignItems: 'center' }}>
                      <div>
                        <span style={{ display: 'block', fontSize: '8.5px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>NIRF Rank</span>
                        <strong style={{ fontSize: '12px', color: '#fff' }}>#{c.nirfRank}</strong>
                      </div>
                      <div>
                        <span style={{ display: 'block', fontSize: '8.5px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>Tuition Fees</span>
                        <strong style={{ fontSize: '11.5px', color: '#3b82f6' }}>₹{(c.feesMin / 100000).toFixed(1)}L - ₹{(c.feesMax / 100000).toFixed(1)}L</strong>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                      <button 
                        onClick={() => router.push(`/college/${c.slug}`)}
                        style={{ flex: 1, padding: '7px', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', color: '#ffffff', fontSize: '10.5px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        View Profile
                      </button>
                      <button 
                        onClick={() => toggleCompare(c)}
                        style={{
                          padding: '7px 12px',
                          borderRadius: '10px',
                          background: isCompareActive ? 'rgba(139,92,246,0.15)' : 'transparent',
                          border: isCompareActive ? '1px solid rgba(139,92,246,0.3)' : '1px solid rgba(255,255,255,0.06)',
                          color: isCompareActive ? '#a855f7' : 'rgba(255,255,255,0.7)',
                          fontSize: '10.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        {isCompareActive ? <Check size={11} /> : <Plus size={11} />}
                        Compare
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ─── PAGINATION PANEL ─── */}
        {!isLoading && pagination.totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '16px', alignItems: 'center' }}>
            <button 
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(p - 1, 1))}
              style={pageBtnStyle}
            >
              <ChevronLeft size={13} />
            </button>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
              Page <strong>{page}</strong> of {pagination.totalPages}
            </span>
            <button 
              disabled={page === pagination.totalPages}
              onClick={() => setPage(p => Math.min(p + 1, pagination.totalPages))}
              style={pageBtnStyle}
            >
              <ChevronRight size={13} />
            </button>
          </div>
        )}

      </main>
    </div>
  );
}

const selectStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '10px',
  padding: '8px 10px',
  color: '#ffffff',
  fontSize: '12px',
  outline: 'none'
};

const pageBtnStyle: React.CSSProperties = {
  width: '30px',
  height: '30px',
  borderRadius: '8px',
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.06)',
  color: '#ffffff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s'
};
