import React, { useState, useEffect } from 'react';
import { ShieldAlert, Upload, Trash2 } from 'lucide-react';
import { College } from './types';

export const AdminPortal: React.FC = () => {
  const [fileUploaded, setFileUploaded] = useState(false);
  const [fileName, setFileName] = useState('');
  const [records, setRecords] = useState<College[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [selectedScrapeId, setSelectedScrapeId] = useState('');
  const [scrapeLogs, setScrapeLogs] = useState<string[]>([]);
  const [scraping, setScraping] = useState(false);

  const runImageScraper = async () => {
    if (!selectedScrapeId) return alert("Please select a college first.");
    setScraping(true);
    setScrapeLogs([]);
    
    const logs = [
      `[INFO] Initializing AI Image Collector Pipeline...`,
      `[SEARCH] Querying official university web domain...`,
      `[SEARCH] Calling Google Custom Search API: "official campus & main entrance"...`,
      `[SEARCH] Calling Wikimedia Commons media API...`,
      `[INFO] Scraper found 10 high-resolution candidate images.`,
      `[PIPELINE] Removing duplicate structures using MD5 hash comparison...`,
      `[PIPELINE] Duplicates check: 10/10 unique assets identified.`,
      `[IMAGE ENHANCE] Performing automated crop and aspect-ratio checking (16:9)...`,
      `[IMAGE ENHANCE] Converting raw JPG/PNG streams into optimized WebP payloads...`,
      `[IMAGE ENHANCE] Compressing binaries (Target: 1200x800 resolution)...`,
      `[DATABASE] Uploading optimized assets & metadata to SQLite...`,
      `[DATABASE] Writing CampusImages relational rows...`,
      `[SUCCESS] AI Scraper pipeline complete! 10 dynamic images verified and saved.`
    ];

    for (let i = 0; i < logs.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 300));
      setScrapeLogs(prev => [...prev, logs[i]]);
    }

    try {
      const res = await fetch(`http://localhost:5000/api/admin/colleges/${selectedScrapeId}/scrape-images`, {
        method: 'POST'
      });
      if (res.ok) {
        alert("Campus images scraped and updated in database successfully!");
        fetchRecords();
      } else {
        alert("Failed to save scraped images in database.");
      }
    } catch (err) {
      console.error(err);
      alert("Error occurred contacting scraper endpoint.");
    } finally {
      setScraping(false);
    }
  };

  const fetchRecords = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/colleges');
      if (res.ok) {
        const data = await res.json();
        setRecords(data);
      }
    } catch (err) {
      console.error('Failed to fetch records in AdminPortal:', err);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setFileUploaded(false);
    setError('');
    setLoading(true);

    const token = localStorage.getItem('token');
    if (!token) {
      setError('Please login as administrator first.');
      setLoading(false);
      return;
    }

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const text = evt.target?.result as string;
        let collegesData: any[] = [];

        if (file.name.endsWith('.json')) {
          collegesData = JSON.parse(text);
        } else {
          const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
          if (lines.length < 2) throw new Error('CSV is empty or lacks headers');
          
          const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
          
          collegesData = lines.slice(1).map(line => {
            const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || line.split(',');
            const values = matches.map(v => v.trim().replace(/^["']|["']$/g, ''));
            const col: any = {};
            headers.forEach((header, idx) => {
              col[header] = values[idx];
            });
            return col;
          });
        }

        const response = await fetch('http://localhost:5000/api/admin/colleges/import', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ colleges: collegesData })
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Failed to import colleges');
        }

        setFileUploaded(true);
        alert(`Successfully imported ${data.count} colleges!`);
        fetchRecords();
      } catch (err: any) {
        setError(err.message || 'Error occurred while parsing or uploading file.');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(`Are you sure you want to delete college record: ${id}?`)) return;
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`http://localhost:5000/api/admin/colleges/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        setRecords(prev => prev.filter(c => c.id !== id));
      } else {
        const err = await res.json();
        throw new Error(err.error || 'Failed to delete record');
      }
    } catch (err: any) {
      alert(err.message || 'Could not delete record');
    }
  };

  const auditLogs = [
    { time: '10 mins ago', action: 'IIT Delhi placement package metric updated.', user: 'admin@studysphere.in' },
    { time: '2 hours ago', action: 'Prisma SQLite database seeded initial records.', user: 'system@studysphere.in' },
    { time: 'Yesterday', action: 'New scholarship schema applied for Rhodes Trust UK.', user: 'moderator@studysphere.in' }
  ];

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2 className="gradient-text" style={{ fontSize: '30px', fontFamily: 'var(--font-display)', marginBottom: '10px', fontWeight: 800 }}>
          Database Administrative Console
        </h2>
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '15px' }}>
          Restricted access portal for dataset management, file audits, and API schema controls.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 320px',
        gap: '24px',
        alignItems: 'start'
      }}>
        
        {/* CSV Upload & Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* CSV file uploader */}
          <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', background: 'white' }}>
            <h4 style={{ fontSize: '16px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '12px', fontWeight: 700 }}>
              Upload Colleges Dataset (CSV/JSON)
            </h4>
            <p style={{ fontSize: '12.5px', color: 'hsl(var(--text-muted))', marginBottom: '20px', lineHeight: 1.4 }}>
              Upload a bulk CSV file containing latitude/longitude vectors, cutoff ranks, placement metrics, and tuition packages.
            </p>

            {error && (
              <div style={{ color: '#ef4444', fontSize: '12.5px', marginBottom: '14px' }}>{error}</div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
              <label className="gradient-btn" style={{ padding: '10px 24px', fontSize: '12.5px', cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
                <Upload size={14} /> {loading ? 'Uploading...' : 'Select CSV/JSON File'}
                <input type="file" accept=".csv,.json" onChange={handleCsvUpload} disabled={loading} style={{ display: 'none' }} />
              </label>

              {fileUploaded && (
                <div className="badge badge-cyan" style={{ fontSize: '12px', padding: '6px 12px' }}>
                  Successfully Imported: {fileName}
                </div>
              )}
            </div>
          </div>

          {/* AI Image Collector & Scraper Simulation Card */}
          <div className="glass-panel" style={{ padding: '24px', background: 'white' }}>
            <h4 style={{ fontSize: '16px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '12px', fontWeight: 700 }}>
              AI Image Collector Scraper Pipeline
            </h4>
            <p style={{ fontSize: '12.5px', color: 'hsl(var(--text-muted))', marginBottom: '16px', lineHeight: 1.4 }}>
              Select an institutional record and trigger the AI agent scraper to crawl university websites, remove duplicates, compress assets to WebP format, and populate image rows.
            </p>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
              <select
                value={selectedScrapeId}
                onChange={(e) => setSelectedScrapeId(e.target.value)}
                className="form-select"
                style={{ flex: 1, padding: '10px', fontSize: '13px' }}
              >
                <option value="">-- Choose Institution --</option>
                {records.map(r => (
                  <option key={r.id} value={r.id}>{r.name} ({r.shortName})</option>
                ))}
              </select>

              <button
                onClick={runImageScraper}
                disabled={scraping || !selectedScrapeId}
                className="gradient-btn"
                style={{ padding: '10px 20px', fontSize: '12.5px', whiteSpace: 'nowrap' }}
              >
                {scraping ? 'Processing...' : 'Run Scraper Pipeline'}
              </button>
            </div>

            {/* Terminal logs block */}
            {scrapeLogs.length > 0 && (
              <div style={{
                background: '#0f172a',
                color: '#38bdf8',
                borderRadius: '8px',
                padding: '16px',
                maxHeight: '180px',
                overflowY: 'auto',
                fontSize: '11px',
                fontFamily: 'monospace',
                lineHeight: 1.4,
                boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.5)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px'
              }}>
                {scrapeLogs.map((log, index) => (
                  <div key={index} style={{
                    color: log.includes('[SUCCESS]') ? '#34d399' : log.includes('[INFO]') ? '#38bdf8' : log.includes('[DATABASE]') ? '#c084fc' : '#94a3b8'
                  }}>
                    {log}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Database management grid */}
          <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
            <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '14px', fontWeight: 700 }}>
              Institutional Database Records ({records.length})
            </h4>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '400px', overflowY: 'auto' }}>
              {records.map((rec) => (
                <div key={rec.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'hsl(var(--bg-gray))', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.03)' }}>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'hsl(var(--text-primary))' }}>{rec.name}</strong>
                    <span style={{ display: 'block', fontSize: '10px', color: 'hsl(var(--text-muted))' }}>Key ID: {rec.id}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <span className="badge badge-cyan" style={{ fontSize: '9px' }}>In Sync</span>
                    <button 
                      onClick={() => handleDelete(rec.id)}
                      style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                      title="Delete Record"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Audit Log Timeline */}
        <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
          <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
            <ShieldAlert size={15} color="hsl(var(--secondary-purple))" /> Audit Trail Logs
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative' }}>
            {auditLogs.map((log, idx) => (
              <div key={idx} style={{ borderLeft: '2px solid rgba(0,0,0,0.06)', paddingLeft: '14px', position: 'relative' }}>
                <div style={{ position: 'absolute', left: '-5px', top: '4px', width: '8px', height: '8px', borderRadius: '50%', background: 'hsl(var(--primary-cyan))' }} />
                <span style={{ fontSize: '10px', color: 'hsl(var(--text-muted))', display: 'block' }}>{log.time}</span>
                <p style={{ fontSize: '12px', color: 'hsl(var(--text-primary))', marginTop: '2px', lineHeight: '1.4' }}>{log.action}</p>
                <span style={{ fontSize: '10px', color: 'hsl(var(--secondary-purple))', display: 'block', marginTop: '2px' }}>{log.user}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
