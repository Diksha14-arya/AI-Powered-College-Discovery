"use client";
import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { Sun, Moon, Info, BookOpen } from 'lucide-react';

interface CampusProps {
  collegeName: string;
}

// Building geometry subcomponent
const Building = ({ position, args, color, name, onClick }: {
  position: [number, number, number];
  args: [number, number, number];
  color: string;
  name: string;
  onClick: () => void;
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Subtle floating micro-animation
  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime();
      meshRef.current.position.y = position[1] + Math.sin(time * 2 + position[0]) * 0.05;
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <boxGeometry args={args} />
      <meshStandardMaterial 
        color={hovered ? '#3b82f6' : color} 
        roughness={0.2}
        metalness={0.8}
        emissive={hovered ? '#3b82f6' : '#000000'}
        emissiveIntensity={hovered ? 0.35 : 0}
      />
    </mesh>
  );
};

export const ThreeDCampus: React.FC<CampusProps> = ({ collegeName }) => {
  const [isNight, setIsNight] = useState(false);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  const zones = {
    'Computer Science Hub': 'State-of-the-art SDE labs, high-throughput compute clusters, and machine learning neural hardware centers.',
    'Central Library': '24/7 research archives, silent studying blocks, digital subscription terminals, and repository databases.',
    'Residential Hostels': 'Fully-equipped double and single occupancy rooms, student dining meshes, and recreation hubs.',
    'Sports Complex': 'Indoor athletic fields, tennis grids, gymnasium suites, and swimming pools.'
  };

  return (
    <div className="glass-panel" style={{ padding: '20px', background: 'rgba(255,255,255,0.75)', height: '480px', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      
      {/* Top Banner Control Panel */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10, borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '12px', marginBottom: '12px' }}>
        <div>
          <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BookOpen size={16} color="hsl(var(--primary-cyan))" />
            3D Digital Twin: {collegeName}
          </h4>
          <span style={{ fontSize: '10.5px', color: 'hsl(var(--text-muted))' }}>Click buildings to explore specific academic zones.</span>
        </div>
        
        <button 
          onClick={() => setIsNight(!isNight)} 
          className="outline-btn"
          style={{ padding: '6px 12px', fontSize: '11px', gap: '6px', background: 'white' }}
        >
          {isNight ? (
            <>
              <Sun size={12} color="#fbbf24" /> Solar Cycle Day
            </>
          ) : (
            <>
              <Moon size={12} color="#7c3aed" /> Cyber Dusk Mode
            </>
          )}
        </button>
      </div>

      {/* R3F Canvas Container */}
      <div style={{ flex: 1, position: 'relative', borderRadius: '12px', overflow: 'hidden' }}>
        <Canvas camera={{ position: [5, 4, 8], fov: 40 }}>
          <color attach="background" args={[isNight ? '#1e1b4b' : '#faf8f5']} />
          
          {/* Day / Night atmospheric lighting toggle */}
          {isNight ? (
            <>
              <ambientLight intensity={0.25} />
              <directionalLight position={[-5, 5, -5]} intensity={0.15} color="#7c3aed" />
              <pointLight position={[0, 3, 0]} intensity={3} color="#3b82f6" distance={10} />
              <pointLight position={[-2, 2, 2]} intensity={2.5} color="#7c3aed" distance={8} />
              <Stars radius={100} depth={50} count={1000} factor={4} saturation={0.5} speed={1} />
            </>
          ) : (
            <>
              <ambientLight intensity={0.9} />
              <directionalLight position={[5, 10, 5]} intensity={1.5} color="#ffffff" castShadow />
              <directionalLight position={[-5, 5, -5]} intensity={0.4} color="#3b82f6" />
            </>
          )}

          {/* Grid base representing university lawn */}
          <gridHelper args={[20, 20, isNight ? '#7c3aed' : '#3b82f6', isNight ? '#312e81' : '#e2e8f0']} position={[0, 0, 0]} />

          {/* Stylized campus buildings */}
          <Building 
            position={[-2, 1, -1]} 
            args={[1.5, 2, 1.5]} 
            color="#7c3aed" 
            name="Computer Science Hub"
            onClick={() => setSelectedZone('Computer Science Hub')}
          />
          <Building 
            position={[2, 0.8, 1]} 
            args={[2, 1.6, 2]} 
            color="#2563eb" 
            name="Central Library"
            onClick={() => setSelectedZone('Central Library')}
          />
          <Building 
            position={[-2.2, 0.6, 2.2]} 
            args={[1.2, 1.2, 1.2]} 
            color="#10b981" 
            name="Residential Hostels"
            onClick={() => setSelectedZone('Residential Hostels')}
          />
          <Building 
            position={[2.2, 0.5, -2]} 
            args={[2.5, 0.8, 1.5]} 
            color="#ec4899" 
            name="Sports Complex"
            onClick={() => setSelectedZone('Sports Complex')}
          />

          <OrbitControls 
            enableZoom={true} 
            maxPolarAngle={Math.PI / 2.1} // Prevent going below ground grid
            minDistance={4}
            maxDistance={12}
          />
        </Canvas>

        {/* Selected Zone Popover panel */}
        {selectedZone && (
          <div style={{ position: 'absolute', bottom: '12px', left: '12px', right: '12px', zIndex: 10 }}>
            <div className="glass-panel" style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.95)', borderLeft: '4px solid #7c3aed', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                <Info size={14} color="hsl(var(--primary-cyan))" />
                <strong style={{ fontSize: '13px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)' }}>
                  {selectedZone}
                </strong>
              </div>
              <p style={{ fontSize: '11.5px', color: 'hsl(var(--text-muted))', lineHeight: '1.4' }}>
                {zones[selectedZone as keyof typeof zones]}
              </p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
