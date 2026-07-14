"use client";
import React, { useState, useEffect } from 'react';
import { College } from './types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { BarChart2, Plus, X } from 'lucide-react';

interface CompareProps {
  initialColleges: College[];
  onSelectCollege: (college: College) => void;
}

export const CollegeCompare: React.FC<CompareProps> = ({ initialColleges }) => {
  const [colleges, setColleges] = useState<College[]>([]);
  const [selectedList, setSelectedList] = useState<College[]>([]);
  const [compareId, setCompareId] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/colleges')
      .then(res => res.json())
      .then(data => {
        setColleges(data);
        if (initialColleges.length > 0) {
          setSelectedList(initialColleges.slice(0, 3));
        } else if (data.length > 0) {
          setSelectedList([data[0]]);
        }
        if (data.length > 0) {
          setCompareId(data[0].id);
        }
      })
      .catch(err => console.error('Compare page fetch failed:', err));
  }, [initialColleges]);

  const handleAdd = () => {
    if (selectedList.length >= 3) return; // Cap at 3 for UI spacing
    const toAdd = colleges.find(c => c.id === compareId);
    if (toAdd && !selectedList.some(c => c.id === toAdd.id)) {
      setSelectedList(prev => [...prev, toAdd]);
    }
  };

  const handleRemove = (id: string) => {
    setSelectedList(prev => prev.filter(c => c.id !== id));
  };

  // Format Recharts packages comparison data
  const chartData = selectedList.map(c => {
    const avgNum = parseFloat(c.avgPackage.replace(/[^0-9.]/g, ''));
    const isGlobal = c.avgPackage.includes('$');
    const avgLpa = isGlobal ? avgNum * 0.85 : avgNum; // Convert USD to INR Lakhs roughly
    
    return {
      name: c.shortName,
      'Average Package (LPA)': Number(avgLpa.toFixed(1)),
      'Placement Rate (%)': c.placementRate
    };
  });

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2 className="gradient-text" style={{ fontSize: '30px', fontFamily: 'var(--font-display)', marginBottom: '10px', fontWeight: 800 }}>
          Side-by-Side Comparison
        </h2>
        <p style={{ color: 'hsl(var(--text-muted))', fontSize: '15px' }}>
          Evaluate salaries, tuition packages, and reservation cutoffs across up to 3 institutions simultaneously.
        </p>
      </div>

      {/* College Add Controls */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: '24px', background: 'white' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, maxWidth: '500px' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'hsl(var(--text-primary))', whiteSpace: 'nowrap' }}>Add College:</span>
          <select 
            value={compareId} 
            onChange={(e) => setCompareId(e.target.value)} 
            className="form-select"
            style={{ background: 'hsl(var(--bg-gray))', border: 'none' }}
          >
            {colleges.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        
        <button 
          onClick={handleAdd} 
          className="gradient-btn"
          disabled={selectedList.length >= 3}
          style={{ padding: '8px 20px', fontSize: '12px' }}
        >
          <Plus size={14} /> Add to Compare Grid
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Matrix comparison table */}
        <div className="glass-panel" style={{ overflowX: 'auto', padding: '10px', background: 'white' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                <th style={{ padding: '16px', color: 'hsl(var(--text-muted))', fontSize: '12.5px', width: '25%' }}>Metrics Matrix</th>
                {selectedList.map(c => (
                  <th key={c.id} style={{ padding: '16px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', fontSize: '14.5px', position: 'relative', fontWeight: 700 }}>
                    {c.shortName}
                    <button 
                      onClick={() => handleRemove(c.id)}
                      style={{ position: 'absolute', right: '10px', top: '16px', background: 'transparent', border: 'none', color: '#9ca3af', cursor: 'pointer' }}
                    >
                      <X size={14} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                <td style={{ padding: '14px 16px', color: 'hsl(var(--text-muted))', fontSize: '12.5px' }}>Location</td>
                {selectedList.map(c => <td key={c.id} style={{ padding: '14px 16px', fontSize: '13px', color: 'hsl(var(--text-primary))' }}>{c.location}</td>)}
              </tr>
              <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                <td style={{ padding: '14px 16px', color: 'hsl(var(--text-muted))', fontSize: '12.5px' }}>Tuition Fees (Annual)</td>
                {selectedList.map(c => <td key={c.id} style={{ padding: '14px 16px', fontSize: '13.5px', fontWeight: 600, color: 'hsl(var(--text-primary))' }}>{c.feesStr}</td>)}
              </tr>
              <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                <td style={{ padding: '14px 16px', color: 'hsl(var(--text-muted))', fontSize: '12.5px' }}>Average Placement Salary</td>
                {selectedList.map(c => <td key={c.id} style={{ padding: '14px 16px', fontSize: '13.5px', fontWeight: 600, color: 'hsl(var(--primary-cyan))' }}>{c.avgPackage}</td>)}
              </tr>
              <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                <td style={{ padding: '14px 16px', color: 'hsl(var(--text-muted))', fontSize: '12.5px' }}>Highest Package (Historic)</td>
                {selectedList.map(c => <td key={c.id} style={{ padding: '14px 16px', fontSize: '13px', color: 'hsl(var(--text-primary))' }}>{c.highestPackage}</td>)}
              </tr>
              <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                <td style={{ padding: '14px 16px', color: 'hsl(var(--text-muted))', fontSize: '12.5px' }}>Placement rate</td>
                {selectedList.map(c => <td key={c.id} style={{ padding: '14px 16px', fontSize: '13px', color: 'hsl(var(--text-primary))' }}>{c.placementRate}% placed</td>)}
              </tr>
              <tr>
                <td style={{ padding: '14px 16px', color: 'hsl(var(--text-muted))', fontSize: '12.5px' }}>Campus Size & Accreditation</td>
                {selectedList.map(c => <td key={c.id} style={{ padding: '14px 16px', fontSize: '12.5px', color: 'hsl(var(--text-primary))' }}>{c.campusSize} ({c.accreditation})</td>)}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Recharts Packages Comparison */}
        {selectedList.length > 0 && (
          <div className="glass-panel" style={{ padding: '20px', background: 'white' }}>
            <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
              <BarChart2 size={16} color="hsl(var(--primary-cyan))" /> Placement Performance Comparison
            </h4>
            <div style={{ width: '100%', height: '280px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
                  <XAxis dataKey="name" stroke="hsl(var(--text-muted))" fontSize={11} />
                  <YAxis stroke="hsl(var(--text-muted))" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ background: 'white', border: '1px solid rgba(0,0,0,0.08)', borderRadius: '8px', color: 'hsl(var(--text-primary))' }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Average Package (LPA)" fill="hsl(var(--primary-cyan))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Placement Rate (%)" fill="hsl(var(--secondary-purple))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <span style={{ display: 'block', textAlign: 'center', fontSize: '10px', color: 'hsl(var(--text-muted))', marginTop: '10px' }}>
              *Global institutions packages converted from USD to LPA equivalents for comparison.
            </span>
          </div>
        )}

      </div>
    </div>
  );
};
