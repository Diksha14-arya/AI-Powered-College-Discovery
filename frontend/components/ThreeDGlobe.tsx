"use client";
import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Html } from '@react-three/drei';
import * as THREE from 'three';
import { College } from './types';
import { Globe as GlobeIcon, MapPin, RefreshCw, Star, Building } from 'lucide-react';

// Procedural Canvas Texture Generator for Offline Fallback
const createProceduralTexture = (type: 'day' | 'normal' | 'specular' | 'clouds') => {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const drawContinent = (c: CanvasRenderingContext2D, points: number[][]) => {
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      c.lineTo(points[i][0], points[i][1]);
    }
    c.closePath();
    c.fill();
  };

  if (type === 'day') {
    // Deep navy oceans
    ctx.fillStyle = '#060a13';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw continents
    ctx.fillStyle = '#0f172a';
    // North & South America
    drawContinent(ctx, [[150, 100], [220, 120], [280, 180], [330, 260], [320, 360], [280, 420], [260, 480], [300, 480], [350, 360], [370, 240], [280, 150], [180, 100]]);
    // Eurasia & Africa
    drawContinent(ctx, [[550, 120], [680, 100], [800, 120], [920, 180], [880, 300], [780, 380], [700, 420], [620, 460], [600, 320], [530, 260], [500, 180]]);
    // Australia
    drawContinent(ctx, [[820, 380], [880, 390], [900, 440], [840, 450]]);
    
    // Neon Cyan Coastline outlines
    ctx.strokeStyle = '#0891b2';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Dotted city lights (neon yellow)
    ctx.fillStyle = '#fef08a';
    for (let i = 0; i < 300; i++) {
      const rx = Math.floor(Math.random() * canvas.width);
      const ry = Math.floor(Math.random() * canvas.height);
      const pixel = ctx.getImageData(rx, ry, 1, 1).data;
      if (pixel[0] === 0x0f && pixel[1] === 0x17) { // matching #0f172a continent
        ctx.fillRect(rx, ry, 2, 2);
      }
    }
  } else if (type === 'clouds') {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      ctx.arc(
        Math.random() * canvas.width, 
        Math.random() * canvas.height, 
        Math.random() * 90 + 40, 
        0, 
        Math.PI * 2
      );
      ctx.fill();
    }
  } else if (type === 'specular') {
    ctx.fillStyle = '#ffffff'; // oceans shiny
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Draw continents black (matte)
    ctx.fillStyle = '#000000';
    drawContinent(ctx, [[150, 100], [220, 120], [280, 180], [330, 260], [320, 360], [280, 420], [260, 480], [300, 480], [350, 360], [370, 240], [280, 150], [180, 100]]);
    drawContinent(ctx, [[550, 120], [680, 100], [800, 120], [920, 180], [880, 300], [780, 380], [700, 420], [620, 460], [600, 320], [530, 260], [500, 180]]);
    drawContinent(ctx, [[820, 380], [880, 390], [900, 440], [840, 450]]);
  } else {
    // Normal flat blue
    ctx.fillStyle = '#8080ff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
};

// 3D Pin Subcomponent with Light Beam, Rotating Cone, Pulsing Ring, and HTML Overlay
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

  const coneHeight = 0.22;
  const isHighlighted = hovered || isSelected;

  // Coordinate offset alignment: Shift ~60 degrees Eastward to align with India on the NASA Earth texture
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 238) * (Math.PI / 180); 

  return (
    <group rotation={[0, -theta, phi - Math.PI / 2]}>
      {/* Translate local Z to sit on the globe radius surface */}
      <group position={[0, 0, globeRadius]}>
        {/* 3D Spinning Cone Pin standing upright relative to the surface normal */}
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
          <coneGeometry args={[0.038, coneHeight, 6]} />
          <meshBasicMaterial 
            color={isHighlighted ? '#ec4899' : '#06b6d4'} 
            toneMapped={false}
          />
        </mesh>

        {/* Pulsing flat ring underneath */}
        <mesh 
          ref={ringRef} 
          rotation={[Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.045, 0.075, 12]} />
          <meshBasicMaterial 
            color={isHighlighted ? '#ec4899' : '#06b6d4'} 
            transparent 
            opacity={0.6} 
            side={THREE.DoubleSide} 
          />
        </mesh>

        {/* Glowing upward beam on hover/select */}
        {isHighlighted && (
          <mesh position={[0, 0, coneHeight / 2 + 0.2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.008, 0.025, 0.4, 6, 1, true]} />
            <meshBasicMaterial 
              color="#06b6d4" 
              transparent 
              opacity={0.4} 
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* HTML tooltip card */}
        {hovered && (
          <Html distanceFactor={8} zIndexRange={[100, 200]}>
            <div className="glass-panel" style={{
              padding: '8px 12px',
              background: 'rgba(10, 10, 10, 0.95)',
              border: '1px solid rgba(6, 182, 212, 0.45)',
              borderRadius: '10px',
              color: '#fff',
              fontSize: '11px',
              whiteSpace: 'nowrap',
              boxShadow: '0 8px 24px rgba(6, 182, 212, 0.25)',
              pointerEvents: 'none',
              transform: 'translate(-50%, -130%)'
            }}>
              <strong style={{ display: 'block', color: '#22d3ee' }}>{college.name}</strong>
              <span style={{ fontSize: '9.5px', color: 'rgba(255, 255, 255, 0.55)', display: 'flex', alignItems: 'center', gap: '3px', marginTop: '2px' }}>
                <Building size={8} /> {college.city}, {college.state}
              </span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};

// Fresnel Atmosphere Glow Shader Material helper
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
      float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.6);
      gl_FragColor = vec4(0.06, 0.71, 0.83, 1.0) * intensity;
    }
  `
};

// Latitude & Longitude to 3D Cartesian coordinates helper mapping matching textures offset
const getCoordinates = (lat: number, lng: number, radius: number) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 238) * (Math.PI / 180);

  const x = radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
};

// Subcomponent rendering quadratic bezier route curves with traveling pulse meshes
const FlightArc = ({ p1, p2 }: { p1: THREE.Vector3; p2: THREE.Vector3 }) => {
  const points = React.useMemo(() => {
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    mid.normalize().multiplyScalar(3.35); // Loop slightly above the sphere boundary
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    return curve.getPoints(24);
  }, [p1, p2]);

  const lineGeometry = React.useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [points]);

  const progressRef = useRef(Math.random());
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    progressRef.current = (progressRef.current + 0.005) % 1;
    if (pulseRef.current) {
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      mid.normalize().multiplyScalar(3.35);
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const pos = curve.getPointAt(progressRef.current);
      pulseRef.current.position.copy(pos);
    }
  });

  const lineObject = React.useMemo(() => {
    return new THREE.Line(
      lineGeometry,
      new THREE.LineBasicMaterial({ color: 0x06b6d4, opacity: 0.25, transparent: true })
    );
  }, [lineGeometry]);

  return (
    <group>
      <primitive object={lineObject} />
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshBasicMaterial color="#a855f7" />
      </mesh>
    </group>
  );
};

// Realistic Earth Sphere incorporating Maps, Speculars, and Clouds
const GlobeSphere = ({ colleges, selectedCollege, onSelectPin, isSpinning, textures }: { 
  colleges: College[]; 
  selectedCollege: College | null;
  onSelectPin: (c: College) => void;
  isSpinning: boolean;
  textures: {
    map: THREE.Texture | null;
    bumpMap: THREE.Texture | null;
    specularMap: THREE.Texture | null;
    cloudsMap: THREE.Texture | null;
  };
}) => {
  const globeRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const globeRadius = 3;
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
        globeRef.current.rotation.y += 0.001;
      }
      // Cinematic inertia movement based on cursor drift vectors
      globeRef.current.rotation.y += (mouse.current.x * 0.12 - globeRef.current.rotation.y) * 0.04;
      globeRef.current.rotation.x += (mouse.current.y * 0.12 - globeRef.current.rotation.x) * 0.04;
    }
    if (cloudsRef.current && isSpinning) {
      cloudsRef.current.rotation.y += 0.0015;
    }
  });

  // Dynamically map traveling flight routes connecting major seeded coordinates
  const connections = React.useMemo(() => {
    const subset = colleges.slice(0, 12).filter(c => c.lat && c.lng);
    const pairs: { p1: THREE.Vector3; p2: THREE.Vector3 }[] = [];
    for (let i = 0; i < subset.length - 1; i++) {
      const c1 = subset[i];
      const c2 = subset[i + 1];
      pairs.push({
        p1: getCoordinates(c1.lat, c1.lng, globeRadius),
        p2: getCoordinates(c2.lat, c2.lng, globeRadius)
      });
    }
    if (subset.length > 2) {
      pairs.push({
        p1: getCoordinates(subset[subset.length - 1].lat, subset[subset.length - 1].lng, globeRadius),
        p2: getCoordinates(subset[0].lat, subset[0].lng, globeRadius)
      });
    }
    return pairs;
  }, [colleges]);

  return (
    <group ref={globeRef}>
      {/* Central Solid Globe */}
      <mesh>
        <sphereGeometry args={[globeRadius, 50, 50]} />
        <meshPhongMaterial 
          map={textures.map || undefined}
          bumpMap={textures.bumpMap || undefined}
          bumpScale={0.15}
          specularMap={textures.specularMap || undefined}
          color={textures.map ? '#ffffff' : undefined} // procedural fallback requires color adjustment
          specular={new THREE.Color('#222222')}
          shininess={25}
        />
      </mesh>

      {/* Cloud Layer Mesh */}
      {textures.cloudsMap && (
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[globeRadius + 0.04, 40, 40]} />
          <meshStandardMaterial 
            map={textures.cloudsMap}
            transparent
            opacity={0.3}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {/* Volumetric Fresnel Atmosphere Halo */}
      <mesh>
        <sphereGeometry args={[globeRadius + 0.09, 40, 40]} />
        <shaderMaterial 
          vertexShader={atmosphereShader.vertexShader}
          fragmentShader={atmosphereShader.fragmentShader}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          transparent
        />
      </mesh>

      {/* 3D College Pins (limiting to top 45 premium colleges in India for performance & clarity) */}
      {colleges.slice(0, 45).map((college) => {
        const isSelected = selectedCollege?.id === college.id;
        return (
          <GlobePin 
            key={college.id}
            lat={college.lat}
            lng={college.lng}
            globeRadius={globeRadius}
            college={college}
            isSelected={isSelected}
            onClick={() => onSelectPin(college)}
          />
        );
      })}

      {/* Animated Flight routing overlays between institutions */}
      {connections.map((pair, idx) => (
        <FlightArc key={idx} p1={pair.p1} p2={pair.p2} />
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

  // Loaded Textures State
  const [textures, setTextures] = useState<{
    map: THREE.Texture | null;
    bumpMap: THREE.Texture | null;
    specularMap: THREE.Texture | null;
    cloudsMap: THREE.Texture | null;
  }>({ map: null, bumpMap: null, specularMap: null, cloudsMap: null });

  // Fetch colleges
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

  // Fetch / Generate Earth Textures
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    
    const p1 = new Promise<THREE.Texture>((resolve) => 
      loader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg', 
        resolve, undefined, () => resolve(createProceduralTexture('day'))
      )
    );
    const p2 = new Promise<THREE.Texture>((resolve) => 
      loader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_normal_2048.jpg', 
        resolve, undefined, () => resolve(createProceduralTexture('normal'))
      )
    );
    const p3 = new Promise<THREE.Texture>((resolve) => 
      loader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_specular_2048.jpg', 
        resolve, undefined, () => resolve(createProceduralTexture('specular'))
      )
    );
    const p4 = new Promise<THREE.Texture>((resolve) => 
      loader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_clouds_1024.png', 
        resolve, undefined, () => resolve(createProceduralTexture('clouds'))
      )
    );

    Promise.all([p1, p2, p3, p4]).then(([map, bump, spec, clouds]) => {
      setTextures({ map, bumpMap: bump, specularMap: spec, cloudsMap: clouds });
    });
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '82vh', overflow: 'hidden', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)' }}>
      
      {/* 3D Canvas wrapper */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }}>
        {loading ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#07070a' }}>
            <div style={{
              width: '60px',
              height: '60px',
              border: '4px solid rgba(6, 182, 212, 0.1)',
              borderTopColor: '#06b6d4',
              borderRadius: '50%',
              animation: 'spin-slow 1.5s linear infinite'
            }} />
          </div>
        ) : (
          <Canvas camera={{ position: [0, 0, 7.2], fov: 45 }}>
            <color attach="background" args={['#07070a']} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[5, 3, 5]} intensity={1.8} />
            <Stars radius={100} depth={50} count={900} factor={4} saturation={0.6} fade speed={1.2} />
            
            <GlobeSphere 
              colleges={colleges} 
              selectedCollege={selectedCollege} 
              onSelectPin={onSelectCollege} 
              isSpinning={isSpinning}
              textures={textures}
            />
            
            <OrbitControls 
              enableZoom={true} 
              enablePan={true}
              minDistance={4}
              maxDistance={12}
              enableDamping={true}
              dampingFactor={0.05}
            />
          </Canvas>
        )}
      </div>

      {/* Floating Instructions/Control Header panel */}
      <div style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 10, maxWidth: '350px', pointerEvents: 'auto' }}>
        <div className="glass-panel" style={{ padding: '20px', background: 'rgba(10, 10, 10, 0.65)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <GlobeIcon color="#06b6d4" size={20} className="animate-pulse" />
            <h2 style={{ fontSize: '18px', fontFamily: 'var(--font-display)', color: '#fff', fontWeight: 800 }}>StudySphere Globe</h2>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: '1.5' }}>
            Click and drag to rotate the planet. Click on a glowing blue 3D pin to discover universities and load their detailed digital campus twins.
          </p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => setIsSpinning(!isSpinning)} 
              className="outline-btn"
              style={{ padding: '8px 14px', fontSize: '11px', flex: 1, background: 'rgba(255,255,255,0.02)', color: '#fff', borderColor: 'rgba(255,255,255,0.1)', display: 'flex', gap: '6px', justifyContent: 'center' }}
            >
              <RefreshCw size={12} className={isSpinning ? 'animate-spin-slow' : ''} /> {isSpinning ? 'Pause Rotation' : 'Auto Rotate'}
            </button>
          </div>
        </div>
      </div>

      {/* Selected Node Details Card Widget */}
      {selectedCollege && (
        <div style={{ position: 'absolute', bottom: '20px', left: '20px', zIndex: 10, maxWidth: '420px', pointerEvents: 'auto' }}>
          <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #06b6d4', background: 'rgba(10, 10, 10, 0.75)', border: '1px solid rgba(255,255,255,0.08)', borderLeftColor: '#06b6d4' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div>
                <span className="badge badge-cyan" style={{ fontSize: '9px', marginBottom: '4px', background: 'rgba(6, 182, 212, 0.15)', borderColor: 'rgba(6, 182, 212, 0.3)', color: '#22d3ee' }}>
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.04)', marginBottom: '14px' }}>
              <div>
                <span style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>Average Fees</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>{selectedCollege.feesStr}</span>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)' }}>Average Package</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#06b6d4' }}>{selectedCollege.avgPackage}</span>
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
