"use client";
import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { College } from './types';
import { Globe as GlobeIcon, MapPin, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';

// Spinner/Globe geometry subcomponent
const GlobeSphere = ({ colleges, selectedCollege, onSelectPin, isSpinning }: { 
  colleges: College[]; 
  selectedCollege: College | null;
  onSelectPin: (c: College) => void;
  isSpinning: boolean;
}) => {
  const globeRef = useRef<THREE.Group>(null);

  // Auto spin
  useFrame(() => {
    if (globeRef.current && isSpinning) {
      globeRef.current.rotation.y += 0.0015;
    }
  });

  // Convert lat/lng to 3D Cartesian coordinates
  const convertLatLngToVector3 = (lat: number, lng: number, radius: number) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);

    const x = -(radius * Math.sin(phi) * Math.sin(theta));
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.cos(theta);

    return new THREE.Vector3(x, y, z);
  };

  const globeRadius = 3;

  return (
    <group ref={globeRef}>
      {/* Central sphere body */}
      <mesh>
        <sphereGeometry args={[globeRadius, 40, 40]} />
        <meshBasicMaterial 
          color="#3b82f6" 
          wireframe 
          transparent 
          opacity={0.12} 
        />
      </mesh>

      {/* Atmospheric glow ring */}
      <mesh>
        <sphereGeometry args={[globeRadius + 0.05, 30, 30]} />
        <meshBasicMaterial 
          color="#7c3aed" 
          wireframe 
          transparent 
          opacity={0.04} 
        />
      </mesh>

      {/* College pins */}
      {colleges.map((college) => {
        const position = convertLatLngToVector3(college.lat, college.lng, globeRadius);
        const isSelected = selectedCollege?.id === college.id;

        return (
          <mesh 
            key={college.id} 
            position={position}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPin(college);
            }}
          >
            <sphereGeometry args={[isSelected ? 0.14 : 0.08, 16, 16]} />
            <meshBasicMaterial 
              color={isSelected ? '#ff007f' : '#2563eb'} 
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

interface GlobeProps {
  onSelectCollege: (college: College) => void;
  selectedCollege: College | null;
}

export const ThreeDGlobe: React.FC<GlobeProps> = ({ onSelectCollege, selectedCollege }) => {
  const [colleges, setColleges] = useState<College[]>([]);
  const [isSpinning, setIsSpinning] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/colleges')
      .then(res => res.json())
      .then(data => {
        setColleges(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load colleges in Globe:', err);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '82vh', overflow: 'hidden', borderRadius: '16px' }}>
      
      {/* 3D Canvas */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }}>
        {loading ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#faf8f5' }}>
            <div style={{
              width: '60px',
              height: '60px',
              border: '4px solid rgba(59, 130, 246, 0.1)',
              borderTopColor: 'hsl(var(--primary-cyan))',
              borderRadius: '50%',
              animation: 'spin-slow 1.5s linear infinite'
            }} />
          </div>
        ) : (
          <Canvas camera={{ position: [0, 0, 7.5], fov: 45 }}>
            <color attach="background" args={['#faf8f5']} />
            <ambientLight intensity={1.5} />
            <pointLight position={[10, 10, 10]} intensity={1.5} />
            <Stars radius={100} depth={50} count={800} factor={3} saturation={0.5} fade speed={0.8} />
            
            <GlobeSphere 
              colleges={colleges} 
              selectedCollege={selectedCollege} 
              onSelectPin={onSelectCollege} 
              isSpinning={isSpinning}
            />
            
            <OrbitControls 
              enableZoom={true} 
              enablePan={true}
              minDistance={4}
              maxDistance={15}
            />
          </Canvas>
        )}
      </div>

      {/* Floating UI Elements (Absolute layout above canvas) */}
      <div style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 10, maxWidth: '360px', pointerEvents: 'auto' }}>
        <div className="glass-panel" style={{ padding: '20px', background: 'rgba(255,255,255,0.92)', boxShadow: '0 8px 32px 0 rgba(31,38,135,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <GlobeIcon color="hsl(var(--primary-cyan))" size={20} />
            <h2 style={{ fontSize: '18px', fontFamily: 'var(--font-display)', color: 'hsl(var(--text-primary))' }}>StudySphere Globe</h2>
          </div>
          <p style={{ fontSize: '12.5px', color: 'hsl(var(--text-muted))', marginBottom: '14px', lineHeight: '1.5' }}>
            Click and drag to rotate the planet. Click on a glowing blue pin to discover universities and load their detailed 3D digital campus twins.
          </p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => setIsSpinning(!isSpinning)} 
              className={`outline-btn ${!isSpinning ? 'active' : ''}`}
              style={{ padding: '6px 12px', fontSize: '11px', flex: 1, background: 'white' }}
            >
              <RefreshCw size={12} /> {isSpinning ? 'Pause Rotation' : 'Auto Rotate'}
            </button>
          </div>
        </div>
      </div>

      {/* Selected Node Details Widget */}
      {selectedCollege && (
        <div style={{ position: 'absolute', bottom: '20px', left: '20px', zIndex: 10, maxWidth: '420px', pointerEvents: 'auto' }}>
          <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid hsl(var(--primary-cyan))', background: 'rgba(255,255,255,0.95)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div>
                <span className="badge badge-cyan" style={{ fontSize: '9px', marginBottom: '4px' }}>
                  {selectedCollege.country}
                </span>
                <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-display)', color: 'hsl(var(--text-primary))' }}>
                  {selectedCollege.name}
                </h3>
                <p style={{ fontSize: '12px', color: 'hsl(var(--text-muted))', marginTop: '2px' }}>
                  National Ranking: #{selectedCollege.nationalRanking} {selectedCollege.globalRanking ? `• Global Ranking: #${selectedCollege.globalRanking}` : ''}
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', background: 'rgba(0,0,0,0.02)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.03)', marginBottom: '14px' }}>
              <div>
                <span style={{ display: 'block', fontSize: '10px', color: 'hsl(var(--text-muted))' }}>Average Fees</span>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'hsl(var(--text-primary))' }}>{selectedCollege.feesStr}</span>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '10px', color: 'hsl(var(--text-muted))' }}>Average Package</span>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'hsl(var(--primary-cyan))' }}>{selectedCollege.avgPackage}</span>
              </div>
            </div>

            <button 
              onClick={() => onSelectCollege(selectedCollege)} 
              className="gradient-btn"
              style={{ width: '100%', padding: '10px', fontSize: '12px' }}
            >
              <MapPin size={13} /> Load 3D Campus Twin
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
