import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { College } from './types';
import { Search, MapPin, Award, BookOpen, ChevronRight, Filter, Heart } from 'lucide-react';

interface DiscoveryProps {
  onSelectCollege: (college: College) => void;
  onNavigateToTab: (tab: string) => void;
}

export const CollegeDiscovery: React.FC<DiscoveryProps> = ({ onSelectCollege, onNavigateToTab }) => {
  const searchParams = useSearchParams();
  const [colleges, setColleges] = useState<College[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [country, setCountry] = useState(searchParams.get('country') || 'All');
  const [type, setType] = useState(searchParams.get('type') || 'All');
  const [loading, setLoading] = useState(true);

  // Sync state with URL params when they change
  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setCountry(searchParams.get('country') || 'All');
    setType(searchParams.get('type') || 'All');
  }, [searchParams]);

  const fetchBookmarks = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setSavedIds([]);
      return;
    }
    fetch('http://localhost:5000/api/users/saved', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.ok ? res.json() : [])
      .then((data: College[]) => {
        if (Array.isArray(data)) {
          setSavedIds(data.map(c => c.id));
        }
      })
      .catch(err => console.error('Failed to fetch bookmarks in Discovery:', err));
  };

  const fetchColleges = () => {
    setLoading(true);
    const query = new URLSearchParams();
    if (search) query.append('search', search);
    if (country !== 'All') query.append('country', country);
    if (type !== 'All') query.append('type', type);
    
    const courseParam = searchParams.get('course');
    if (courseParam) query.append('course', courseParam);

    fetch(`http://localhost:5000/api/colleges?${query.toString()}`)
      .then(res => {
        if (res.ok) return res.json();
        // If server returns paginated response, extract the data array
        return res.json().then(j => Array.isArray(j) ? j : j.data || []);
      })
      .then(data => {
        setColleges(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load colleges in Discovery:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchColleges();
    fetchBookmarks();
  }, [country, type, searchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchColleges();
    fetchBookmarks();
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Search Header Banner */}
      <div className="glass-panel" style={{ padding: '20px', background: 'white', marginBottom: '24px' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={18} color="#9ca3af" style={{ position: 'absolute', left: '14px', top: '12px' }} />
            <input 
              type="text" 
              value={search} 
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by college name, city, state, or courses (e.g. Computer Science, MBBS)..." 
              className="form-input"
              style={{ paddingLeft: '44px', background: 'hsl(var(--bg-gray))', border: 'none' }}
            />
          </div>
          <button type="submit" className="gradient-btn" style={{ padding: '0 24px' }}>
            Search Directory
          </button>
        </form>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '260px 1fr',
        gap: '24px',
        alignItems: 'start'
      }}>
        {/* Sidebar Filters */}
        <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
            <Filter size={15} color="hsl(var(--secondary-purple))" />
            <h4 style={{ color: 'hsl(var(--text-primary))', fontSize: '15px', fontFamily: 'var(--font-display)', fontWeight: 700 }}>Refine Directory</h4>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px' }}>Geographic Region</label>
              <select value={country} onChange={(e) => setCountry(e.target.value)} className="form-select">
                <option value="All">Global (All Regions)</option>
                <option value="India">India</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Singapore">Singapore</option>
                <option value="Germany">Germany</option>
                <option value="Canada">Canada</option>
                <option value="Australia">Australia</option>
                <option value="Switzerland">Switzerland</option>
                <option value="Japan">Japan</option>
                <option value="China">China</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', display: 'block', marginBottom: '6px' }}>Funding Class</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className="form-select">
                <option value="All">All Types</option>
                <option value="Government">Government / Public</option>
                <option value="Private">Private / Autonomous</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Listings */}
        <div>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
              <div style={{
                width: '50px',
                height: '50px',
                border: '4px solid rgba(59, 130, 246, 0.1)',
                borderTopColor: 'hsl(var(--primary-cyan))',
                borderRadius: '50%',
                animation: 'spin-slow 1s linear infinite'
              }} />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {colleges.map((college) => (
                <div key={college.id} className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', background: 'white' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
                      <span className={college.type === 'Government' ? 'badge badge-cyan' : 'badge badge-purple'} style={{ fontSize: '9px' }}>
                        {college.type}
                      </span>
                      <span style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))' }}>{college.country}</span>
                      {savedIds.includes(college.id) && (
                        <Heart size={12} color="#ff007f" fill="#ff007f" style={{ display: 'inline-block' }} />
                      )}
                    </div>

                    <h4 style={{ fontSize: '18px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', fontWeight: 800 }}>
                      {college.name}
                    </h4>
                    
                    <p style={{ fontSize: '12px', color: 'hsl(var(--text-muted))', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={12} /> {college.location}
                    </p>

                    <div style={{ display: 'flex', gap: '14px', marginTop: '12px' }}>
                      <span style={{ fontSize: '12px', color: 'hsl(var(--text-primary))' }}>
                        National Rank: <strong>#{college.nationalRanking}</strong>
                      </span>
                      <span style={{ fontSize: '12px', color: 'hsl(var(--primary-cyan))' }}>
                        Avg Package: <strong>{college.avgPackage}</strong>
                      </span>
                    </div>

                    {/* Image Previews for Smart Search */}
                    {college.images && college.images.length > 0 && (
                      <div style={{ display: 'flex', gap: '8px', marginTop: '14px', overflowX: 'auto', paddingBottom: '4px', maxWidth: '500px' }}>
                        {college.images.slice(0, 4).map((img) => (
                          <div 
                            key={img.id} 
                            style={{ 
                              width: '90px', 
                              height: '60px', 
                              position: 'relative', 
                              borderRadius: '6px', 
                              overflow: 'hidden',
                              border: '1px solid rgba(0,0,0,0.05)',
                              flexShrink: 0
                            }}
                          >
                            <img 
                              src={img.thumbnailUrl || img.imageUrl} 
                              alt={img.title} 
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                              loading="lazy"
                            />
                            <div style={{
                              position: 'absolute',
                              bottom: 0, left: 0, right: 0,
                              background: 'rgba(0,0,0,0.6)',
                              color: 'white',
                              fontSize: '8px',
                              padding: '2px 4px',
                              textAlign: 'center',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}>
                              {img.category}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => onSelectCollege(college)}
                    className="gradient-btn"
                    style={{ padding: '8px 16px', fontSize: '12.5px' }}
                  >
                    View Details <ChevronRight size={14} />
                  </button>
                </div>
              ))}

              {colleges.length === 0 && (
                <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'hsl(var(--text-muted))', background: 'white' }}>
                  No institutions found matching the search criteria.
                </div>
              )}

            </div>
          )}
        </div>
      </div>

    </div>
  );
};
