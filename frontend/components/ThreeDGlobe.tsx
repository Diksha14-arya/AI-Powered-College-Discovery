"use client";
import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Html } from '@react-three/drei';
import * as THREE from 'three';
import { College } from './types';
import { Globe as GlobeIcon, MapPin, RefreshCw, Building } from 'lucide-react';

// Local texture paths — served from /public/textures/ (no CORS issues)
const TEXTURE_PATHS = {
  day:    '/textures/earth_day.jpg',
  bump:   '/textures/earth_normal.jpg',
  spec:   '/textures/earth_specular.jpg',
  clouds: '/textures/earth_clouds.png',
};

// Rayleigh Scattering Blue Atmosphere Shader
const atmosphereShader = {
  vertexShader: `
    varying vec3 vNormal;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec3 vNormal;
    void main() {
      float intensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.5);
      gl_FragColor = vec4(0.35, 0.65, 1.0, 1.0) * intensity * 0.85;
    }
  `
};

// 3D Pin Subcomponent
const GlobePin = ({ lat, lng, globeRadius, college, isSelected, onClick }: {
  lat: number;
  lng: number;
  globeRadius: number;
  college: College;
  isSelected: boolean;
  onClick: () => void;
}) => {
  const [hovered, setHovered] = useState(false);
  const coneRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (coneRef.current) {
      coneRef.current.rotation.y = elapsed * 1.5;
    }
    if (ringRef.current) {
      const s = 1 + Math.sin(elapsed * 4) * 0.18;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  const coneHeight = 0.12;
  const isHighlighted = hovered || isSelected;

  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 238) * (Math.PI / 180); 

  return (
    <group rotation={[0, -theta, phi - Math.PI / 2]}>
      <group position={[0, 0, globeRadius]}>
        <mesh 
          ref={coneRef}
          rotation={[Math.PI / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHovered(false);
          }}
        >
          <coneGeometry args={[0.03, coneHeight, 8]} />
          <meshBasicMaterial 
            color={isHighlighted ? '#ec4899' : '#00f0ff'} 
            toneMapped={false}
          />
        </mesh>

        <mesh 
          ref={ringRef} 
          rotation={[Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.035, 0.055, 12]} />
          <meshBasicMaterial 
            color={isHighlighted ? '#ec4899' : '#00f0ff'} 
            transparent 
            opacity={0.8} 
            side={THREE.DoubleSide} 
          />
        </mesh>

        {isHighlighted && (
          <mesh position={[0, 0, coneHeight / 2 + 0.1]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.006, 0.02, 0.25, 6, 1, true]} />
            <meshBasicMaterial 
              color="#00f0ff" 
              transparent 
              opacity={0.6} 
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {hovered && (
          <Html distanceFactor={6} zIndexRange={[100, 200]}>
            <div className="glass-panel" style={{
              padding: '8px 12px',
              background: 'rgba(10, 15, 30, 0.95)',
              border: '1px solid rgba(0, 240, 255, 0.5)',
              borderRadius: '10px',
              color: '#ffffff',
              fontSize: '11px',
              whiteSpace: 'nowrap',
              boxShadow: '0 8px 24px rgba(0, 240, 255, 0.3)',
              pointerEvents: 'none',
              transform: 'translate(-50%, -130%)'
            }}>
              <strong style={{ display: 'block', color: '#38bdf8' }}>{college.name}</strong>
              <span style={{ fontSize: '9.5px', color: 'rgba(255, 255, 255, 0.7)', display: 'flex', alignItems: 'center', gap: '3px', marginTop: '2px' }}>
                <Building size={9} /> {college.city}, {college.state}
              </span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};

const getCoordinates = (lat: number, lng: number, radius: number) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 238) * (Math.PI / 180);

  const x = radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
};

const FlightArc = ({ p1, p2, radius }: { p1: THREE.Vector3; p2: THREE.Vector3; radius: number }) => {
  const points = useMemo(() => {
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    mid.normalize().multiplyScalar(radius * 1.12);
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    return curve.getPoints(24);
  }, [p1, p2, radius]);

  const lineGeometry = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [points]);

  const progressRef = useRef(Math.random());
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    progressRef.current = (progressRef.current + 0.004) % 1;
    if (pulseRef.current) {
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      mid.normalize().multiplyScalar(radius * 1.12);
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const pos = curve.getPointAt(progressRef.current);
      pulseRef.current.position.copy(pos);
    }
  });

  const lineObject = useMemo(() => {
    return new THREE.Line(
      lineGeometry,
      new THREE.LineBasicMaterial({ color: 0x00f0ff, opacity: 0.35, transparent: true })
    );
  }, [lineGeometry]);

  return (
    <group>
      <primitive object={lineObject} />
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.015, 8, 8]} />
        <meshBasicMaterial color="#ec4899" />
      </mesh>
    </group>
  );
};

const GlobeSphere = ({ colleges, selectedCollege, onSelectPin, isSpinning, textures }: { 
  colleges: College[]; 
  selectedCollege: College | null;
  onSelectPin: (c: College) => void;
  isSpinning: boolean;
  textures: {
    day: THREE.Texture | null;
    bump: THREE.Texture | null;
    spec: THREE.Texture | null;
    clouds: THREE.Texture | null;
  };
}) => {
  const globeRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const earthRadius = 1.8;
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame(() => {
    if (globeRef.current) {
      if (isSpinning) {
        globeRef.current.rotation.y += 0.0008;
      }
      globeRef.current.rotation.y += (mouse.current.x * 0.04 - globeRef.current.rotation.y) * 0.02;
      globeRef.current.rotation.x += (mouse.current.y * 0.04 - globeRef.current.rotation.x) * 0.02;
    }
    if (cloudsRef.current && isSpinning) {
      cloudsRef.current.rotation.y += 0.0003;
    }
  });

  const connections = useMemo(() => {
    const subset = colleges.slice(0, 14).filter(c => c.lat && c.lng);
    const pairs: { p1: THREE.Vector3; p2: THREE.Vector3 }[] = [];
    for (let i = 0; i < subset.length - 1; i++) {
      const c1 = subset[i];
      const c2 = subset[i + 1];
      pairs.push({
        p1: getCoordinates(c1.lat, c1.lng, earthRadius),
        p2: getCoordinates(c2.lat, c2.lng, earthRadius)
      });
    }
    if (subset.length > 2) {
      pairs.push({
        p1: getCoordinates(subset[subset.length - 1].lat, subset[subset.length - 1].lng, earthRadius),
        p2: getCoordinates(subset[0].lat, subset[0].lng, earthRadius)
      });
    }
    return pairs;
  }, [colleges]);

  return (
    <group ref={globeRef} position={[0.2, 0, 0]}>
      {/* Photorealistic Earth Mesh */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[earthRadius, 64, 64]} />
        <meshPhongMaterial
          map={textures.day ?? undefined}
          bumpMap={textures.bump ?? undefined}
          bumpScale={0.05}
          specularMap={textures.spec ?? undefined}
          specular={new THREE.Color(0x333333)}
          shininess={25}
          // Fallback ocean-blue base color so globe isn't white while textures load
          color={textures.day ? '#ffffff' : '#1a4a7a'}
        />
      </mesh>

      {/* Cloud Layer (earthRadius * 1.01) */}
      <mesh ref={cloudsRef} scale={[1.012, 1.012, 1.012]}>
        <sphereGeometry args={[earthRadius, 64, 64]} />
        <meshStandardMaterial 
          map={textures.clouds || undefined}
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#ffffff"
        />
      </mesh>

      {/* Atmosphere Blue Glow Layer (earthRadius * 1.03) */}
      <mesh scale={[1.035, 1.035, 1.035]}>
        <sphereGeometry args={[earthRadius, 64, 64]} />
        <shaderMaterial 
          vertexShader={atmosphereShader.vertexShader}
          fragmentShader={atmosphereShader.fragmentShader}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          transparent
        />
      </mesh>

      {/* 3D College Pins */}
      {colleges.slice(0, 45).map((college) => {
        const isSelected = selectedCollege?.id === college.id;
        return (
          <GlobePin 
            key={college.id}
            lat={college.lat}
            lng={college.lng}
            globeRadius={earthRadius}
            college={college}
            isSelected={isSelected}
            onClick={() => onSelectPin(college)}
          />
        );
      })}

      {/* Animated Flight Routes */}
      {connections.map((pair, idx) => (
        <FlightArc key={idx} p1={pair.p1} p2={pair.p2} radius={earthRadius} />
      ))}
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
  const [textures, setTextures] = useState<{
    day: THREE.Texture | null;
    bump: THREE.Texture | null;
    spec: THREE.Texture | null;
    clouds: THREE.Texture | null;
  }>({ day: null, bump: null, spec: null, clouds: null });

  useEffect(() => {
    fetch('/api/colleges')
      .then(res => res.json())
      .then(data => {
        const list = Array.isArray(data) ? data : (data?.data || []);
        setColleges(list);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load colleges in Globe:', err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const loader = new THREE.TextureLoader();

    const loadTex = (url: string, label: string) => {
      return new Promise<THREE.Texture | null>((resolve) => {
        console.log(`[Globe] Loading texture: ${label} from ${url}`);
        loader.load(
          url,
          (tex) => {
            console.log(`[Globe] ✅ Texture loaded successfully: ${label}`, tex);
            resolve(tex);
          },
          undefined,
          (err) => {
            console.error(`[Globe] ❌ Failed to load texture: ${label}`, err);
            resolve(null);
          }
        );
      });
    };

    Promise.all([
      loadTex(TEXTURE_PATHS.day,    'earth_day'),
      loadTex(TEXTURE_PATHS.bump,   'earth_normal'),
      loadTex(TEXTURE_PATHS.spec,   'earth_specular'),
      loadTex(TEXTURE_PATHS.clouds, 'earth_clouds'),
    ]).then(([day, bump, spec, clouds]) => {
      console.log('[Globe] All textures resolved:', { day: !!day, bump: !!bump, spec: !!spec, clouds: !!clouds });
      setTextures({ day, bump, spec, clouds });
    });
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '82vh', overflow: 'hidden', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)', background: '#030508' }}>
      
      {/* 3D Canvas wrapper */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }}>
        {loading ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#030508' }}>
            <div style={{
              width: '60px',
              height: '60px',
              border: '4px solid rgba(0, 240, 255, 0.1)',
              borderTopColor: '#00f0ff',
              borderRadius: '50%',
              animation: 'spin-slow 1.5s linear infinite'
            }} />
          </div>
        ) : (
          <Canvas camera={{ position: [0, 0, 5.2], fov: 45 }}>
            <color attach="background" args={['#030508']} />
            
            {/* Day / Night Lighting */}
            <ambientLight intensity={0.45} />
            <directionalLight position={[10, 5, 5]} intensity={2.5} castShadow />
            
            {/* Space Star Field */}
            <Stars radius={300} depth={60} count={3000} factor={7} saturation={0.5} fade speed={1.5} />
            
            <GlobeSphere 
              colleges={colleges} 
              selectedCollege={selectedCollege} 
              onSelectPin={onSelectCollege} 
              isSpinning={isSpinning}
              textures={textures}
            />
            
            <OrbitControls 
              enableZoom={true} 
              enablePan={false}
              minDistance={3.2}
              maxDistance={9.5}
              enableDamping={true}
              dampingFactor={0.05}
              target={[0.2, 0, 0]}
            />
          </Canvas>
        )}
      </div>

      {/* Floating Control Header */}
      <div style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 10, maxWidth: '350px', pointerEvents: 'auto' }}>
        <div className="glass-panel" style={{ padding: '20px', background: 'rgba(5, 10, 20, 0.75)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <GlobeIcon color="#00f0ff" size={20} className="animate-pulse" />
            <h2 style={{ fontSize: '18px', fontFamily: 'var(--font-display)', color: '#fff', fontWeight: 800 }}>NASA Photorealistic Earth</h2>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: '1.5' }}>
            Interactive 3D Earth digital twin with photorealistic land textures, oceans, atmospheric scattering glow, clouds, and university pins.
          </p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => setIsSpinning(!isSpinning)} 
              className="outline-btn"
              style={{ padding: '8px 14px', fontSize: '11px', flex: 1, background: 'rgba(255,255,255,0.04)', color: '#fff', borderColor: 'rgba(255,255,255,0.12)', display: 'flex', gap: '6px', justifyContent: 'center' }}
            >
              <RefreshCw size={12} className={isSpinning ? 'animate-spin-slow' : ''} /> {isSpinning ? 'Pause Rotation' : 'Auto Rotate'}
            </button>
          </div>
        </div>
      </div>

      {/* Selected Node Card Widget */}
      {selectedCollege && (
        <div style={{ position: 'absolute', bottom: '20px', left: '20px', zIndex: 10, maxWidth: '420px', pointerEvents: 'auto' }}>
          <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #00f0ff', background: 'rgba(5, 10, 20, 0.85)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div>
                <span className="badge badge-cyan" style={{ fontSize: '9px', marginBottom: '4px', background: 'rgba(0, 240, 255, 0.15)', borderColor: 'rgba(0, 240, 255, 0.3)', color: '#38bdf8' }}>
                  {selectedCollege.country}
                </span>
                <h3 style={{ fontSize: '18px', fontFamily: 'var(--font-display)', color: '#fff', fontWeight: 800 }}>
                  {selectedCollege.name}
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  National Ranking: #{selectedCollege.nationalRanking} {selectedCollege.globalRanking ? `• Global Ranking: #${selectedCollege.globalRanking}` : ''}
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '14px' }}>
              <div>
                <span style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>Average Fees</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>{selectedCollege.feesStr}</span>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>Average Package</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#00f0ff' }}>{selectedCollege.avgPackage}</span>
              </div>
            </div>

            <button 
              onClick={() => onSelectCollege(selectedCollege)} 
              className="gradient-btn"
              style={{ width: '100%', padding: '10px', fontSize: '12.5px' }}
            >
              <MapPin size={13} /> Load 3D Campus Twin
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
