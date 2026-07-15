"use client";
import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, LineChart, Line
} from 'recharts';

interface PlacementData {
  year: number;
  placementPercentage: number;
  avgPackage: number;
  medianPackage: number;
  highestPackage: number;
  topRecruiters: string | string[];
}

interface PlacementChartProps {
  data: PlacementData[];
}

export default function PlacementChart({ data }: PlacementChartProps) {
  if (!data || data.length === 0) {
    return (
      <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>No Placement History Available</span>
      </div>
    );
  }

  // Map package string representations to arrays if formatted by CSV parser
  const chartData = data.map(item => ({
    ...item,
    avg: Number(item.avgPackage),
    highest: Number(item.highestPackage),
    rate: Number(item.placementPercentage)
  })).sort((a, b) => a.year - b.year);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      
      {/* 1. Bar Chart for Package statistics */}
      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '16px', padding: '16px' }}>
        <h4 style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', marginBottom: '14px', letterSpacing: '0.04em' }}>
          Salary Packages (LPA)
        </h4>
        <div style={{ width: '100%', height: '220px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="year" stroke="rgba(255,255,255,0.4)" fontSize={11} />
              <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
              <Tooltip 
                contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                labelStyle={{ color: '#fff', fontWeight: 'bold' }}
              />
              <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="avg" name="Average LPA" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="highest" name="Highest LPA" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Line Chart for Placement Rate progression */}
      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '16px', padding: '16px' }}>
        <h4 style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', marginBottom: '14px', letterSpacing: '0.04em' }}>
          Placement Rate Progression (%)
        </h4>
        <div style={{ width: '100%', height: '220px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="year" stroke="rgba(255,255,255,0.4)" fontSize={11} />
              <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} domain={[50, 100]} />
              <Tooltip 
                contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                labelStyle={{ color: '#fff', fontWeight: 'bold' }}
              />
              <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
              <Line type="monotone" dataKey="rate" name="Placement %" stroke="#10b981" strokeWidth={2.5} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
