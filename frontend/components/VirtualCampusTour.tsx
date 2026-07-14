"use client";
import React, { useState, Suspense } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, Stars, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Compass, Info, MapPin, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface TourProps {
  collegeName: string;
}

interface TourSpot {
  id: string;
  name: string;
  textureUrl: string;
  description: string;
  hotspots: {
    position: [number, number, number];
    targetSpotId: string;
    label: string;
  }[];
}

const TOUR_SPOTS: TourSpot[] = [
  {
    id: 'entrance',
    name: 'Main Quad & Avenues',
    textureUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=2000&q=80',
    description: 'Welcome to the main entry point. Beautiful colonial archways, central lawns, and pathway arteries leading to all departments.',
    hotspots: [
      { position: [10, 0, -10], targetSpotId: 'library', label: 'Go to Central Library' },
      { position: [-10, 0, 10], targetSpotId: 'hostels', label: 'Go to Hostels' }
    ]
  },
  {
    id: 'library',
    name: 'Central Library Archives',
    textureUrl: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=2000&q=80',
    description: 'The academic heart of the institution, housing over 1 million printed volumes and interactive computer research systems.',
    hotspots: [
      { position: [-10, 0, 10], targetSpotId: 'entrance', label: 'Return to Main Quad' },
      { position: [10, 0, 10], targetSpotId: 'sports', label: 'Go to Sports Complex' }
    ]
  },
  {
    id: 'hostels',
    name: 'Student Hostels & Gardens',
    textureUrl: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=2000&q=80',
    description: 'Lush green residency quarters. Peaceful lawns, single and double room structures, and nighttime canteens.',
    hotspots: [
      { position: [10, 0, -10], targetSpotId: 'entrance', label: 'Return to Main Quad' }
    ]
  },
  {
    id: 'sports',
    name: 'Sports Complex & Swimming Center',
    textureUrl: 'https://images.unsplash.com/photo-1541252260730-0412e8e2108e?auto=format&fit=crop&w=2000&q=80',
    description: 'Comprehensive sports amenities including running tracks, indoor basketball courts, and an Olympic-sized aquatics arena.',
    hotspots: [
      { position: [-10, 0, -10], targetSpotId: 'library', label: 'Go to Central Library' }
    ]
  }
];

// Inner sphere mesh component that loads the panorama texture
const PanoramaSphere = ({ textureUrl }: { textureUrl: string }) => {
  // Load texture using Three.js texture loader
  const texture = useLoader(THREE.TextureLoader, textureUrl);
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.x = -1; // Flip the image horizontally so it renders correctly from the inside

  return (
    <mesh>
      <sphereGeometry args={[500, 60, 40]} />
      <meshBasicMaterial map={texture} side={THREE.DoubleSide} />
    </mesh>
  );
};

// Procedural fallback sphere when image loading fails
const FallbackSphere = () => {
  return (
    <mesh>
      <sphereGeometry args={[500, 60, 40]} />
      <meshBasicMaterial color="#1e1b4b" side={THREE.DoubleSide} wireframe />
    </mesh>
  );
};

// Error Boundary for React Three Fiber suspense texture loading failures
class TourErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("TourErrorBoundary caught loading crash:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Interactive hotspot pin component
const Hotspot = ({ position, label, onClick }: {
  position: [number, number, number];
  label: string;
  onClick: () => void;
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <mesh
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
      <sphereGeometry args={[0.6, 16, 16]} />
      <meshBasicMaterial color={hovered ? '#ec4899' : '#3b82f6'} />
      <Html distanceFactor={15}>
        <div style={{
          background: 'rgba(15, 23, 42, 0.85)',
          color: 'white',
          padding: '4px 10px',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.25)',
          fontSize: '10px',
          whiteSpace: 'nowrap',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          pointerEvents: 'none'
        }}>
          📍 {label}
        </div>
      </Html>
    </mesh>
  );
};

export const VirtualCampusTour: React.FC<TourProps> = ({ collegeName }) => {
  const [activeSpotId, setActiveSpotId] = useState('entrance');
  const activeSpot = TOUR_SPOTS.find(s => s.id === activeSpotId) || TOUR_SPOTS[0];

  return (
    <div className="glass-panel" style={{ 
      padding: '20px', 
      background: 'rgba(255,255,255,0.75)', 
      height: '520px', 
      display: 'flex', 
      flexDirection: 'column', 
      position: 'relative', 
      overflow: 'hidden' 
    }}>
      
      {/* Top Controls Bar */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        zIndex: 10, 
        borderBottom: '1px solid rgba(0,0,0,0.06)', 
        paddingBottom: '12px', 
        marginBottom: '12px' 
      }}>
        <div>
          <h4 style={{ fontSize: '15px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Compass size={16} color="hsl(var(--secondary-purple))" />
            360° Virtual Campus Tour: {collegeName}
          </h4>
          <span style={{ fontSize: '10.5px', color: 'hsl(var(--text-muted))' }}>
            Click and drag to pan 360°. Click hotspots (pins) to explore different rooms.
          </span>
        </div>

        {/* Spot selection tabs */}
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          {TOUR_SPOTS.map(spot => (
            <button
              key={spot.id}
              onClick={() => setActiveSpotId(spot.id)}
              className={`tab-btn ${activeSpotId === spot.id ? 'active' : ''}`}
              style={{ padding: '6px 10px', fontSize: '10px' }}
            >
              {spot.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* R3F Panorama Stage */}
      <div style={{ flex: 1, position: 'relative', borderRadius: '12px', overflow: 'hidden' }}>
        <Canvas camera={{ position: [0, 0, 0.1], fov: 60 }}>
          <TourErrorBoundary fallback={<FallbackSphere />}>
            <Suspense fallback={<FallbackSphere />}>
              <PanoramaSphere textureUrl={activeSpot.textureUrl} />
            </Suspense>
          </TourErrorBoundary>

          {/* Render interactive Hotspots */}
          {activeSpot.hotspots.map((hs, i) => (
            <Hotspot
              key={i}
              position={hs.position}
              label={hs.label}
              onClick={() => setActiveSpotId(hs.targetSpotId)}
            />
          ))}

          {/* Floating stardust effect inside panorama */}
          <Stars radius={200} depth={50} count={500} factor={4} saturation={0.5} speed={0.5} />

          <OrbitControls
            enableZoom={true}
            enablePan={false}
            zoomSpeed={0.5}
            rotateSpeed={0.4}
          />
        </Canvas>

        {/* Active Spot Description Popover */}
        <div style={{ 
          position: 'absolute', 
          bottom: '12px', 
          left: '12px', 
          right: '12px', 
          zIndex: 10 
        }}>
          <div className="glass-panel" style={{ 
            padding: '12px 16px', 
            background: 'rgba(255,255,255,0.92)', 
            borderLeft: '4px solid hsl(var(--primary-cyan))', 
            boxShadow: '0 4px 20px rgba(0,0,0,0.06)' 
          }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
              <Info size={14} color="hsl(var(--primary-cyan))" />
              <strong style={{ fontSize: '13px', color: 'hsl(var(--text-primary))', fontFamily: 'var(--font-display)' }}>
                Viewing Spot: {activeSpot.name}
              </strong>
            </div>
            <p style={{ fontSize: '11px', color: 'hsl(var(--text-muted))', lineHeight: '1.4' }}>
              {activeSpot.description}
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
