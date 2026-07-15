"use client";
import React from 'react';
import useSWR from 'swr';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, Award, ShieldAlert, Users, 
  TrendingUp, Download, CheckCircle, BarChart2 
} from 'lucide-react';

const fetcher = (url: string) => fetch(url).then(res => {
  if (!res.ok) throw new Error(res.status === 403 ? 'Access Restricted' : 'Error loading analytics');
  return res.json();
});

// Lazy load Recharts projection components
const ResponsiveContainer = dynamic(() => import('recharts').then(mod => mod.ResponsiveContainer), { ssr: false });
const AreaChart = dynamic(() => import('recharts').then(mod => mod.AreaChart), { ssr: false });
const Area = dynamic(() => import('recharts').then(mod => mod.Area), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(mod => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(mod => mod.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import('recharts').then(mod => mod.CartesianGrid), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(mod => mod.Tooltip), { ssr: false });
const Legend = dynamic(() => import('recharts').then(mod => mod.Legend), { ssr: false });

export default function ProfessorDashboard() {
  const router = useRouter();
  const { data, error, isLoading } = useSWR('/api/professor/insights', fetcher);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '14px', color: '#fff' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.06)', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
        <span>COMPILING ACADEMIC METRICS & TRENDS...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '65vh', color: '#fff' }}>
        <div style={{ background: '#0e1420', border: '1px solid rgba(255,59,48,0.2)', padding: '36px', borderRadius: '24px', textAlign: 'center', maxWidth: '400px' }}>
          <ShieldAlert size={36} color="#ff3b30" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#ff3b30' }}>Access Gated / Denied</h3>
          <p style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.5)', marginTop: '8px', lineHeight: 1.5 }}>
            This workspace contains private institutional analytics. To view these metrics, sign in with an authorized **Professor** or **Administrator** account role.
          </p>
          <button onClick={() => router.push('/auth')} className="gradient-btn" style={{ marginTop: '20px', padding: '8px 18px', fontSize: '12px' }}>
            Authenticate Account
          </button>
        </div>
      </div>
    );
  }

  const handleExportCSV = () => {
    // Generate CSV mockup
    const headers = "Student Name,Course,Risk Level,Reason\n";
    const rows = data.atRiskStudents.map((s: any) => `"${s.name}","${s.course}","${s.riskLevel}","${s.reason}"`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'professor_at_risk_students.csv');
    a.click();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', color: '#ffffff' }}>
      
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '14px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontFamily: 'var(--font-display)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={20} color="#c084fc" className="animate-pulse" /> Faculty Analytics Dashboard
          </h1>
          <p style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.4)', marginTop: '3px' }}>Monitor student performances, seat allocations, and placement LPA regressions.</p>
        </div>
        <button 
          onClick={handleExportCSV}
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            padding: '8px 16px',
            fontSize: '11.5px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: '#fff'
          }}
        >
          <Download size={13} /> Export PDF/CSV
        </button>
      </div>

      {/* Overview Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px' }}>
        <div style={statCardStyle}>
          <Users size={16} color="#8b5cf6" />
          <div>
            <span style={statLabelStyle}>Enrolled Institutions</span>
            <strong style={statValStyle}>{data.collegesCount} Seeded</strong>
          </div>
        </div>
        <div style={statCardStyle}>
          <TrendingUp size={16} color="#10b981" />
          <div>
            <span style={statLabelStyle}>Predicted Placement LPA (2026)</span>
            <strong style={statValStyle}>9.6 LPA Avg</strong>
          </div>
        </div>
        <div style={statCardStyle}>
          <BarChart2 size={16} color="#3b82f6" />
          <div>
            <span style={statLabelStyle}>High Risk Candidates</span>
            <strong style={statValStyle}>3 Flagged</strong>
          </div>
        </div>
      </div>

      {/* 2-Column charts and tracking */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '28px' }}>
        
        {/* Placement Regressions Chart */}
        <div style={{ background: '#0e1420', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '24px', padding: '20px' }}>
          <h3 style={{ fontSize: '13.5px', fontWeight: 800, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <TrendingUp size={14} color="#10b981" /> Placements Package Regression Projections
          </h3>
          <div style={{ width: '100%', height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.placementsForecast}>
                <defs>
                  <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProj" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="year" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
                <Tooltip contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: '11px', marginTop: '10px' }} />
                <Area type="monotone" dataKey="avgLpa" name="Verified Avg Salary" stroke="#3b82f6" fillOpacity={1} fill="url(#colorAvg)" />
                <Area type="monotone" dataKey="projected" name="Projected Regression LPA" stroke="#8b5cf6" strokeDasharray="5 5" fillOpacity={1} fill="url(#colorProj)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <span style={{ display: 'block', fontSize: '10.5px', color: 'rgba(255,255,255,0.4)', marginTop: '16px', textAlign: 'center' }}>
            🚨 Projections are calculated using linear regression lines and are not absolute guarantees.
          </span>
        </div>

        {/* At Risk Candidates list */}
        <div style={{ background: '#0e1420', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '24px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 style={{ fontSize: '13.5px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldAlert size={14} color="#ff3b30" /> At-Risk Engagement Watchlist
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {data.atRiskStudents.map((s: any) => {
              const colors = {
                High: { border: 'rgba(239,68,68,0.25)', bg: 'rgba(239,68,68,0.06)', text: '#ef4444' },
                Medium: { border: 'rgba(245,158,11,0.25)', bg: 'rgba(245,158,11,0.06)', text: '#f59e0b' },
                Low: { border: 'rgba(59,130,246,0.25)', bg: 'rgba(59,130,246,0.06)', text: '#3b82f6' }
              }[s.riskLevel as 'High' | 'Medium' | 'Low'];

              return (
                <div 
                  key={s.id}
                  style={{
                    background: colors.bg,
                    border: `1px solid ${colors.border}`,
                    borderRadius: '12px',
                    padding: '10px 14px',
                    fontSize: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{s.name} <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', fontWeight: 'normal' }}>({s.course})</span></strong>
                    <span style={{ fontSize: '9px', fontWeight: 800, color: colors.text }}>{s.riskLevel} RISK</span>
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: '4px', fontSize: '11px', lineHeight: 1.45 }}>{s.reason}</p>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* 2-Column course allocation metrics and actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px' }}>
        
        {/* Course Allocation Metrics */}
        <div style={{ background: '#0e1420', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '24px', padding: '20px' }}>
          <h3 style={{ fontSize: '13.5px', fontWeight: 800, marginBottom: '14px' }}>Course Allocation Demands</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)', textAlign: 'left' }}>
                <th style={{ padding: '8px' }}>Program</th>
                <th style={{ padding: '8px', textAlign: 'center' }}>Demand index</th>
                <th style={{ padding: '8px', textAlign: 'right' }}>Growth YoY</th>
              </tr>
            </thead>
            <tbody>
              {data.courseDemands.map((c: any, idx: number) => (
                <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 600 }}>{c.name}</td>
                  <td style={{ padding: '10px 8px', textAlign: 'center' }}>{c.demandIndex}/100</td>
                  <td style={{ padding: '10px 8px', textAlign: 'right', color: c.growth.startsWith('+') ? '#10b981' : '#ef4444' }}>{c.growth}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* AI Recommendations */}
        <div style={{ background: '#0e1420', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '24px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 style={{ fontSize: '13.5px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={14} color="#c084fc" /> AI Suggested Interventions
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {data.recommendations.map((rec: any) => (
              <div key={rec.id} style={{ display: 'flex', gap: '10px', background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: '12px', fontSize: '11.5px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <CheckCircle size={14} color="#a855f7" style={{ flexShrink: 0, marginTop: '2px' }} />
                <p style={{ lineHeight: 1.45 }}>{rec.action}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}

const statCardStyle: React.CSSProperties = {
  background: '#0e1420',
  border: '1px solid rgba(255,255,255,0.06)',
  borderRadius: '16px',
  padding: '16px 20px',
  display: 'flex',
  alignItems: 'center',
  gap: '14px'
};

const statLabelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '10px',
  color: 'rgba(255,255,255,0.4)',
  textTransform: 'uppercase',
  letterSpacing: '0.04em'
};

const statValStyle: React.CSSProperties = {
  fontSize: '15px',
  color: '#ffffff',
  fontWeight: 700
};
