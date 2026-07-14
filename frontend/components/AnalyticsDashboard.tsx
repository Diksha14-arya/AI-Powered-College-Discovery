"use client";
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BarChart2, Eye, Award, MessageSquare, TrendingUp } from 'lucide-react';

export const AnalyticsDashboard: React.FC = () => {
  
  // Mock traffic data
  const trafficData = [
    { name: 'Jan', Visitors: 4000, Admissions: 2400 },
    { name: 'Feb', Visitors: 5000, Admissions: 2800 },
    { name: 'Mar', Visitors: 7800, Admissions: 4300 },
    { name: 'Apr', Visitors: 6100, Admissions: 3900 },
    { name: 'May', Visitors: 9500, Admissions: 6200 },
    { name: 'Jun', Visitors: 12000, Admissions: 8500 }
  ];

  // Mock regional split data
  const regionData = [
    { name: 'North India', value: 400 },
    { name: 'South India', value: 300 },
    { name: 'West/East', value: 200 },
    { name: 'International', value: 100 }
  ];

  const COLORS = ['#3b82f6', '#7c3aed', '#ec4899', '#f59e0b'];

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2 className="gradient-text" style={{ fontSize: '30px', fontFamily: 'var(--font-display)', marginBottom: '10px', fontWeight: 800 }}>
          Real-Time User Engagement Analytics
        </h2>
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '15px' }}>
          Platform audits monitoring active counselors, query thresholds, and database discovery volumes.
        </p>
      </div>

      {/* Highlights Metrics Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', textTransform: 'uppercase', fontWeight: 500 }}>Active Sessions</span>
            <Eye size={16} color="hsl(var(--primary-cyan))" />
          </div>
          <h3 style={{ fontSize: '24px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginTop: '8px', fontWeight: 800 }}>1,842</h3>
          <span style={{ fontSize: '10px', color: '#10b981', fontWeight: 500 }}>+12% vs last hour</span>
        </div>

        <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', textTransform: 'uppercase', fontWeight: 500 }}>Match Queries Run</span>
            <TrendingUp size={16} color="hsl(var(--primary-cyan))" />
          </div>
          <h3 style={{ fontSize: '24px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginTop: '8px', fontWeight: 800 }}>24,810</h3>
          <span style={{ fontSize: '10px', color: '#10b981', fontWeight: 500 }}>+8% vs yesterday</span>
        </div>

        <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', textTransform: 'uppercase', fontWeight: 500 }}>Community QA Posts</span>
            <MessageSquare size={16} color="hsl(var(--secondary-purple))" />
          </div>
          <h3 style={{ fontSize: '24px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginTop: '8px', fontWeight: 800 }}>4,912</h3>
          <span style={{ fontSize: '10px', color: 'hsl(var(--text-muted))' }}>Steady volume</span>
        </div>

        <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', textTransform: 'uppercase', fontWeight: 500 }}>Admissions Tracked</span>
            <Award size={16} color="hsl(var(--primary-cyan))" />
          </div>
          <h3 style={{ fontSize: '24px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginTop: '8px', fontWeight: 800 }}>329</h3>
          <span style={{ fontSize: '10px', color: '#10b981', fontWeight: 500 }}>+18% placement rate</span>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 340px',
        gap: '24px',
        alignItems: 'start'
      }}>
        {/* Area charts traffic */}
        <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
          <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
            <BarChart2 size={16} color="hsl(var(--primary-cyan))" /> Traffic & Discovery Area Curve
          </h4>
          
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary-cyan))" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="hsl(var(--primary-cyan))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorAdmissions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--secondary-purple))" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="hsl(var(--secondary-purple))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
                <XAxis dataKey="name" stroke="hsl(var(--text-muted))" fontSize={11} />
                <YAxis stroke="hsl(var(--text-muted))" fontSize={11} />
                <Tooltip contentStyle={{ background: 'white', border: '1px solid rgba(0,0,0,0.08)', color: 'hsl(var(--text-primary))' }} />
                <Area type="monotone" dataKey="Visitors" stroke="hsl(var(--primary-cyan))" fillOpacity={1} fill="url(#colorVisitors)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="Admissions" stroke="hsl(var(--secondary-purple))" fillOpacity={1} fill="url(#colorAdmissions)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie chart regional split */}
        <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
          <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
            User Regional Demographics
          </h4>
          
          <div style={{ width: '100%', height: '200px', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={regionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {regionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'white', border: '1px solid rgba(0,0,0,0.08)', color: 'hsl(var(--text-primary))' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
            {regionData.map((entry, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: COLORS[idx] }} />
                  {entry.name}
                </span>
                <strong style={{ color: 'hsl(var(--text-primary))' }}>{entry.value} students</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};
