import React, { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Waves,
} from 'lucide-react';
import { motionStore, type AudienceLens, type ThemeMode } from '../state/motionStore';
import { useAppState } from '../state/useAppState';
import { cn } from '../components/ui/Primitives';
import {
  ACOUSTIC_CORE_FRAGMENT_SHADER,
  ACOUSTIC_CORE_VERTEX_SHADER,
  AGORA_FRAGMENT_SHADER,
  AGORA_VERTEX_SHADER,
  HALO_FRAGMENT_SHADER,
  HALO_VERTEX_SHADER,
} from '../shaders/agoraField';

export interface CampusNode {
  id: string;
  name: string;
  city: string;
  members: number;
  program?: string;
  lead?: string;
  highlightFor?: AudienceLens | AudienceLens[];
}

export interface ResonanceObservatoryProps {
  nodes?: CampusNode[];
  heightClassName?: string;
  compact?: boolean;
  onSelectNode?: (nodeId: string | null) => void;
  onJoinChapter?: (node: CampusNode) => void;
  showControlsOverlay?: boolean;
  className?: string;
}

interface PlacedNode extends CampusNode {
  position: THREE.Vector3;
  normal: THREE.Vector3;
  flagship: boolean;
  audiences: AudienceLens[];
}

interface ArcCurve {
  points: THREE.Vector3[];
  fromId: string;
  toId: string;
}

const TOTAL_NODES = 45;
const GLOBE_RADIUS = 1.34;
const DEFAULT_CAM: [number, number, number] = [0, 0.28, 4.75];
const COMPACT_CAM: [number, number, number] = [0, 0.22, 5.1];

const SATELLITE_CITIES = [
  'Jaipur', 'Lucknow', 'Chandigarh', 'Hyderabad', 'Chennai', 'Ahmedabad', 'Indore', 'Bhopal',
  'Kochi', 'Guwahati', 'Bhubaneswar', 'Dehradun', 'Nagpur', 'Surat', 'Visakhapatnam',
  'Coimbatore', 'Mysuru', 'Patna', 'Ranchi', 'Raipur', 'Amritsar', 'Shillong', 'Panaji',
  'Thiruvananthapuram', 'Vadodara', 'Nashik', 'Udaipur', 'Jammu', 'Kanpur', 'Mangaluru',
  'Agra', 'Siliguri', 'Gwalior',
];

const AUDIENCE_ORDER: AudienceLens[] = ['students', 'colleges', 'brands', 'community'];
const AUDIENCE_YAW: Record<AudienceLens, number> = {
  students: 0,
  colleges: Math.PI / 2,
  brands: Math.PI,
  community: (Math.PI * 3) / 2,
};

const PALETTES: Record<ThemeMode, {
  baseLight: string;
  baseDark: string;
  accent: string;
  secondary: string;
  brass: string;
  arc: string;
  satellite: string;
  pinRing: string;
}> = {
  light: {
    baseLight: '#F3ECE0',
    baseDark: '#232734',
    accent: '#C43E26',
    secondary: '#176851',
    brass: '#A6784B',
    arc: '#9F9686',
    satellite: '#686D78',
    pinRing: '#FFFFFF',
  },
  dark: {
    baseLight: '#F3ECE0',
    baseDark: '#1E2330',
    accent: '#EA5B40',
    secondary: '#34B88F',
    brass: '#C99B67',
    arc: '#475166',
    satellite: '#8F98AA',
    pinRing: '#0C0E12',
  },
};

function placeNodes(input: CampusNode[]): PlacedNode[] {
  const placed: PlacedNode[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  const flagshipCount = Math.min(input.length, 14);

  // Place flagship nodes evenly in a clean, easily clickable mid-latitude band (-0.65..0.65)
  for (let i = 0; i < flagshipCount; i++) {
    const t = flagshipCount > 1 ? i / (flagshipCount - 1) : 0.5;
    const y = 0.62 - t * 1.24;
    const r = Math.sqrt(Math.max(0.08, 1 - y * y));
    const theta = i * 2.15 + 0.35;
    const normal = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize();
    const position = normal.clone().multiplyScalar(GLOBE_RADIUS);
    const source = input[i];
    const audiences = Array.isArray(source.highlightFor)
      ? source.highlightFor
      : source.highlightFor
        ? [source.highlightFor]
        : [];
    placed.push({ ...source, position, normal, flagship: true, audiences });
  }

  // Remaining subtle satellite nodes on Fibonacci sphere
  const satCount = Math.max(0, TOTAL_NODES - flagshipCount);
  for (let s = 0; s < satCount; s++) {
    const y = 1 - ((s + 0.5) / Math.max(1, satCount)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * (s + flagshipCount);
    const normal = new THREE.Vector3(Math.cos(theta) * r, y * 0.94, Math.sin(theta) * r).normalize();
    const position = normal.clone().multiplyScalar(GLOBE_RADIUS);
    const city = SATELLITE_CITIES[s % SATELLITE_CITIES.length];
    placed.push({
      id: `chapter-${city.toLowerCase().replace(/[^a-z]/g, '')}`,
      name: `${city} Campus Chapter`,
      city,
      members: 45 + ((s * 31) % 115),
      program: 'Peer Fluency Circles & Mind Nutrients Batches',
      position,
      normal,
      flagship: false,
      audiences: [AUDIENCE_ORDER[s % 4]],
    });
  }
  return placed;
}

function buildConstellation(nodes: PlacedNode[]): {
  geometry: THREE.BufferGeometry;
  curves: ArcCurve[];
} {
  const flagships = nodes.filter((n) => n.flagship);
  const positions: number[] = [];
  const curves: ArcCurve[] = [];
  const seen = new Set<string>();
  const segments = 20;

  flagships.forEach((node, i) => {
    const neighbors = flagships
      .map((other, j) => ({ j, d: node.position.distanceToSquared(other.position) }))
      .filter((entry) => entry.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2);

    for (const { j } of neighbors) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const a = node.position;
      const b = flagships[j].position;
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= segments; s++) {
        const t = s / segments;
        const p = a
          .clone()
          .lerp(b, t)
          .normalize()
          .multiplyScalar(GLOBE_RADIUS + Math.sin(Math.PI * t) * 0.14);
        pts.push(p);
        if (s > 0) {
          const prev = pts[s - 1];
          positions.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
        }
      }
      curves.push({ points: pts, fromId: node.id, toId: flagships[j].id });
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return { geometry, curves };
}

function AgoraBackdrop({ theme }: { theme: ThemeMode }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uLightMix: { value: theme === 'light' ? 1 : 0 },
          uEnergy: { value: 0 },
          uPointer: { value: new THREE.Vector2() },
          uAccent: { value: new THREE.Color(PALETTES[theme].accent) },
          uSecondary: { value: new THREE.Color(PALETTES[theme].secondary) },
        },
        vertexShader: AGORA_VERTEX_SHADER,
        fragmentShader: AGORA_FRAGMENT_SHADER,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    material.uniforms.uAccent.value.set(PALETTES[theme].accent);
    material.uniforms.uSecondary.value.set(PALETTES[theme].secondary);
  }, [theme, material]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, delta) => {
    const u = material.uniforms;
    if (!motionStore.reducedMotion) u.uTime.value += delta;
    u.uLightMix.value = THREE.MathUtils.damp(u.uLightMix.value, motionStore.theme === 'light' ? 1 : 0, 6, delta);
    const e = Math.max(motionStore.voiceEnergy, motionStore.pulseImpulse * 0.75);
    u.uEnergy.value = THREE.MathUtils.damp(u.uEnergy.value, e, 5, delta);
    const p = u.uPointer.value as THREE.Vector2;
    p.x = THREE.MathUtils.damp(p.x, motionStore.pointerNdcX, 3, delta);
    p.y = THREE.MathUtils.damp(p.y, motionStore.pointerNdcY, 3, delta);
  });

  return (
    <mesh renderOrder={-2}>
      <sphereGeometry args={[22, 32, 24]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

function SculptedAcousticCore({ theme }: { theme: ThemeMode }) {
  const palette = PALETTES[theme];
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const ringEqRef = useRef<THREE.Group>(null);
  const ringMeridianRef = useRef<THREE.Mesh>(null);
  const ticksRef = useRef<THREE.InstancedMesh>(null);

  const coreMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uLightMix: { value: theme === 'light' ? 1 : 0 },
          uEnergy: { value: 0 },
          uBaseLight: { value: new THREE.Color(PALETTES.light.baseLight) },
          uBaseDark: { value: new THREE.Color(PALETTES.dark.baseDark) },
          uAccent: { value: new THREE.Color(PALETTES[theme].accent) },
          uSecondary: { value: new THREE.Color(PALETTES[theme].secondary) },
        },
        vertexShader: ACOUSTIC_CORE_VERTEX_SHADER,
        fragmentShader: ACOUSTIC_CORE_FRAGMENT_SHADER,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const haloMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uEnergy: { value: 0 },
          uLightMix: { value: theme === 'light' ? 1 : 0 },
          uAccent: { value: new THREE.Color(PALETTES[theme].accent) },
          uSecondary: { value: new THREE.Color(PALETTES[theme].secondary) },
        },
        vertexShader: HALO_VERTEX_SHADER,
        fragmentShader: HALO_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    coreMaterial.uniforms.uAccent.value.set(palette.accent);
    coreMaterial.uniforms.uSecondary.value.set(palette.secondary);
    haloMaterial.uniforms.uAccent.value.set(palette.accent);
    haloMaterial.uniforms.uSecondary.value.set(palette.secondary);
  }, [palette, coreMaterial, haloMaterial]);

  useEffect(
    () => () => {
      coreMaterial.dispose();
      haloMaterial.dispose();
    },
    [coreMaterial, haloMaterial]
  );

  // Build 60 precision astrolabe degree ticks on equatorial brass ring
  useEffect(() => {
    const mesh = ticksRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;
      const rad = 1.03;
      dummy.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad);
      dummy.rotation.set(0, -a, 0);
      dummy.scale.set(major ? 1.8 : 1, 1, major ? 1.4 : 0.85);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((_, delta) => {
    const rm = motionStore.reducedMotion;
    const energy = Math.max(motionStore.voiceEnergy, motionStore.pulseImpulse * 0.85);
    const lightTarget = motionStore.theme === 'light' ? 1 : 0;

    if (!rm) {
      coreMaterial.uniforms.uTime.value += delta * (1 + energy * 1.4);
    }
    coreMaterial.uniforms.uEnergy.value = THREE.MathUtils.damp(
      coreMaterial.uniforms.uEnergy.value,
      energy,
      8,
      delta
    );
    coreMaterial.uniforms.uLightMix.value = THREE.MathUtils.damp(
      coreMaterial.uniforms.uLightMix.value,
      lightTarget,
      6,
      delta
    );
    haloMaterial.uniforms.uEnergy.value = coreMaterial.uniforms.uEnergy.value;
    haloMaterial.uniforms.uLightMix.value = coreMaterial.uniforms.uLightMix.value;

    if (coreMeshRef.current) {
      const scaleTarget = 1 + energy * 0.14;
      coreMeshRef.current.scale.setScalar(
        THREE.MathUtils.damp(coreMeshRef.current.scale.x, scaleTarget, 8, delta)
      );
      if (!rm) coreMeshRef.current.rotation.y += delta * (0.12 + energy * 0.6);
    }
    if (!rm && ringEqRef.current) {
      ringEqRef.current.rotation.y -= delta * (0.18 + energy * 0.65);
    }
    if (!rm && ringMeridianRef.current) {
      ringMeridianRef.current.rotation.z += delta * (0.14 + energy * 0.5);
    }
  });

  return (
    <group>
      {/* Smooth Sculpted Acoustic Core (detail 12 = 3,380 triangles — silky 60fps) */}
      <mesh ref={coreMeshRef}>
        <icosahedronGeometry args={[0.68, 12]} />
        <primitive object={coreMaterial} attach="material" />
      </mesh>

      {/* Soft Acoustic Fresnel Atmosphere */}
      <mesh>
        <sphereGeometry args={[0.88, 32, 24]} />
        <primitive object={haloMaterial} attach="material" />
      </mesh>

      {/* Precision Machined Equatorial Astrolabe Ring + 60 Degree Ticks */}
      <group ref={ringEqRef} rotation={[0.24, 0, -0.14]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.03, 0.014, 16, 96]} />
          <meshStandardMaterial
            color={palette.accent}
            metalness={0.78}
            roughness={0.24}
            emissive={palette.accent}
            emissiveIntensity={0.14}
          />
        </mesh>
        <instancedMesh ref={ticksRef} args={[undefined, undefined, 60]}>
          <boxGeometry args={[0.045, 0.008, 0.008]} />
          <meshStandardMaterial color={palette.brass} metalness={0.8} roughness={0.28} />
        </instancedMesh>
      </group>

      {/* Secondary Jade Meridian Ring */}
      <mesh ref={ringMeridianRef} rotation={[0.42, Math.PI / 3.2, 0.18]}>
        <torusGeometry args={[1.16, 0.011, 14, 96]} />
        <meshStandardMaterial
          color={palette.secondary}
          metalness={0.72}
          roughness={0.28}
          emissive={palette.secondary}
          emissiveIntensity={0.12}
        />
      </mesh>

      {/* Subtle Outer Geodesic Equator Hairline */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[GLOBE_RADIUS, 0.004, 8, 96]} />
        <meshBasicMaterial color={palette.arc} transparent opacity={0.48} />
      </mesh>
    </group>
  );
}

function SignalPulses({ curves, theme }: { curves: ArcCurve[]; theme: ThemeMode }) {
  const count = Math.min(18, curves.length);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const phases = useMemo(() => Array.from({ length: count }, (_, i) => i / Math.max(1, count)), [count]);
  const clockRef = useRef(0);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh || count === 0) return;
    const energy = Math.max(motionStore.voiceEnergy, motionStore.pulseImpulse);
    if (!motionStore.reducedMotion) {
      clockRef.current += delta * (0.28 + energy * 0.95);
    }
    for (let i = 0; i < count; i++) {
      const pts = curves[i % curves.length].points;
      const t = (phases[i] + clockRef.current) % 1;
      const idx = t * (pts.length - 1);
      const low = Math.floor(idx);
      const high = Math.min(pts.length - 1, low + 1);
      const frac = idx - low;
      dummy.position.lerpVectors(pts[low], pts[high], frac);
      const s = 0.75 + Math.sin(t * Math.PI) * 0.65 + energy * 0.45;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (count === 0) return null;
  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.022, 10, 8]} />
      <meshBasicMaterial color={PALETTES[theme].accent} />
    </instancedMesh>
  );
}

interface FlagshipPinProps {
  node: PlacedNode;
  theme: ThemeMode;
  selected: boolean;
  hovered: boolean;
  highlighted: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}

function FlagshipPin({
  node,
  theme,
  selected,
  hovered,
  highlighted,
  onHover,
  onSelect,
}: FlagshipPinProps) {
  const palette = PALETTES[theme];
  const groupRef = useRef<THREE.Group>(null);
  const reticleRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef(0);

  const orientQuat = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), node.normal);
    return q;
  }, [node.normal]);

  const pinColor = selected ? palette.accent : highlighted ? palette.secondary : palette.brass;

  useFrame((_, delta) => {
    if (groupRef.current) {
      const target = selected ? 1.38 : hovered ? 1.24 : 1;
      groupRef.current.scale.setScalar(
        THREE.MathUtils.damp(groupRef.current.scale.x, target, 10, delta)
      );
    }
    if (reticleRef.current && selected) {
      if (!motionStore.reducedMotion) pulseRef.current += delta * 2.4;
      const ringScale = 1 + 0.18 * Math.sin(pulseRef.current);
      reticleRef.current.scale.setScalar(ringScale);
    }
  });

  return (
    <group position={node.position} quaternion={orientQuat}>
      {/* Generous invisible hit sphere for effortless clicking */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(node.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = '';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(node.id);
        }}
      >
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Visible layered beacon */}
      <group ref={groupRef}>
        <mesh>
          <sphereGeometry args={[0.052, 18, 14]} />
          <meshStandardMaterial
            color={pinColor}
            emissive={pinColor}
            emissiveIntensity={selected ? 0.85 : hovered ? 0.45 : 0.18}
            roughness={0.25}
            metalness={0.35}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[0.075, 0.008, 10, 28]} />
          <meshBasicMaterial color={selected ? palette.accent : palette.pinRing} transparent opacity={0.9} />
        </mesh>
        {selected ? (
          <mesh ref={reticleRef}>
            <torusGeometry args={[0.125, 0.007, 10, 36]} />
            <meshBasicMaterial color={palette.accent} transparent opacity={0.78} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
}

interface GlobeAssemblyProps {
  nodes: PlacedNode[];
  theme: ThemeMode;
  audience: AudienceLens;
  selectedId: string | null;
  hoveredId: string | null;
  autoSpin: boolean;
  userDragging: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}

function GlobeAssembly({
  nodes,
  theme,
  audience,
  selectedId,
  hoveredId,
  autoSpin,
  userDragging,
  onHover,
  onSelect,
}: GlobeAssemblyProps) {
  const groupRef = useRef<THREE.Group>(null);
  const satRef = useRef<THREE.InstancedMesh>(null);
  const spinRef = useRef(0);

  const flagships = useMemo(() => nodes.filter((n) => n.flagship), [nodes]);
  const satellites = useMemo(() => nodes.filter((n) => !n.flagship), [nodes]);
  const { geometry: arcGeometry, curves } = useMemo(() => buildConstellation(nodes), [nodes]);

  const selectedNode = useMemo(
    () => flagships.find((n) => n.id === selectedId) ?? null,
    [flagships, selectedId]
  );

  // Direct radial signal beam from core to selected chapter
  const beamGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const pos = selectedNode
      ? new Float32Array([0, 0, 0, selectedNode.position.x, selectedNode.position.y, selectedNode.position.z])
      : new Float32Array([0, 0, 0, 0, 0, 0]);
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geom;
  }, [selectedNode]);

  useEffect(
    () => () => {
      arcGeometry.dispose();
    },
    [arcGeometry]
  );
  useEffect(
    () => () => {
      beamGeometry.dispose();
    },
    [beamGeometry]
  );

  useEffect(() => {
    const mesh = satRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    satellites.forEach((n, i) => {
      dummy.position.copy(n.position);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [satellites]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const rm = motionStore.reducedMotion;

    if (!userDragging) {
      if (autoSpin && !rm) {
        spinRef.current += delta * 0.14;
        const targetYaw = AUDIENCE_YAW[motionStore.activeAudience] + spinRef.current;
        group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetYaw, 2.8, delta);
        group.rotation.x = THREE.MathUtils.damp(
          group.rotation.x,
          -motionStore.pointerNdcY * 0.1 + 0.08,
          3,
          delta
        );
      } else if (selectedNode) {
        // Gently orient selected chapter toward the viewer (+Z) when paused/focused
        const targetYaw = Math.atan2(-selectedNode.position.x, selectedNode.position.z);
        const targetPitch = Math.asin(
          THREE.MathUtils.clamp(selectedNode.position.y / GLOBE_RADIUS, -0.8, 0.8)
        ) * 0.55;
        group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetYaw, 3.2, delta);
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetPitch, 3.2, delta);
      }
    }

    motionStore.pulseImpulse = Math.max(0, motionStore.pulseImpulse - delta * 0.9);
  });

  return (
    <group ref={groupRef}>
      <SculptedAcousticCore theme={theme} />

      <lineSegments geometry={arcGeometry}>
        <lineBasicMaterial
          color={PALETTES[theme].arc}
          transparent
          opacity={theme === 'light' ? 0.52 : 0.58}
        />
      </lineSegments>

      {selectedNode ? (
        <lineSegments geometry={beamGeometry}>
          <lineBasicMaterial color={PALETTES[theme].accent} transparent opacity={0.88} />
        </lineSegments>
      ) : null}

      <SignalPulses curves={curves} theme={theme} />

      {satellites.length > 0 ? (
        <instancedMesh ref={satRef} args={[undefined, undefined, satellites.length]}>
          <sphereGeometry args={[0.022, 10, 8]} />
          <meshStandardMaterial
            color={PALETTES[theme].satellite}
            roughness={0.5}
            metalness={0.2}
          />
        </instancedMesh>
      ) : null}

      {flagships.map((node) => (
        <FlagshipPin
          key={node.id}
          node={node}
          theme={theme}
          selected={node.id === selectedId}
          hovered={node.id === hoveredId}
          highlighted={node.audiences.includes(audience)}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    // Cleanly render SVG fallback.
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function StaticObservatory({ nodes, selectedId }: { nodes: PlacedNode[]; selectedId: string | null }) {
  return (
    <svg viewBox="-2.1 -1.9 4.2 3.8" className="h-full w-full" role="img" aria-label="Civic Agora campus observatory">
      <circle r="1.34" fill="none" stroke="var(--color-border)" strokeWidth="0.014" />
      <circle r="1.16" fill="none" stroke="var(--color-accent-secondary)" strokeWidth="0.014" />
      <circle r="1.03" fill="none" stroke="var(--color-accent)" strokeWidth="0.02" />
      <circle r="0.64" fill="var(--color-surface-muted)" stroke="var(--color-text-muted)" strokeWidth="0.015" />
      {nodes
        .filter((n) => n.flagship)
        .map((n) => (
          <circle
            key={n.id}
            cx={n.position.x}
            cy={-n.position.y}
            r={n.id === selectedId ? 0.085 : 0.05}
            fill={n.id === selectedId ? 'var(--color-accent)' : 'var(--color-accent-secondary)'}
          />
        ))}
    </svg>
  );
}

export function ResonanceObservatory({
  nodes = [],
  heightClassName = 'h-[340px] sm:h-[380px]',
  compact = false,
  onSelectNode,
  onJoinChapter,
  showControlsOverlay = true,
  className,
}: ResonanceObservatoryProps): React.JSX.Element {
  const { theme, audience, selectedCampusId, setSelectedCampusId, openOnboarding } = useAppState();
  const placed = useMemo(() => placeNodes(nodes), [nodes]);
  const flagships = useMemo(() => placed.filter((n) => n.flagship), [placed]);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [autoSpin, setAutoSpin] = useState(true);
  const [userDragging, setUserDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [webgl] = useState(detectWebGL);
  const [visible, setVisible] = useState(true);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const energyTextRef = useRef<HTMLSpanElement>(null);
  const energyBarRef = useRef<HTMLDivElement>(null);
  const pulseTimerRef = useRef<number>(0);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '120px',
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const level = Math.max(motionStore.voiceEnergy, motionStore.pulseImpulse * 0.82);
      const pct = Math.min(100, Math.round(level * 100));
      if (energyTextRef.current) {
        energyTextRef.current.textContent = `${String(pct).padStart(2, '0')}%`;
      }
      if (energyBarRef.current) {
        energyBarRef.current.style.width = `${Math.max(8, pct)}%`;
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(
    () => () => {
      window.clearInterval(pulseTimerRef.current);
      document.body.style.cursor = '';
    },
    []
  );

  const activeChapter = useMemo(() => {
    const targetId = hoveredId ?? selectedCampusId;
    return flagships.find((n) => n.id === targetId) ?? flagships[0] ?? placed[0] ?? null;
  }, [flagships, placed, hoveredId, selectedCampusId]);

  const selectChapterById = useCallback(
    (id: string) => {
      setSelectedCampusId(id);
      onSelectNode?.(id);
      setHasInteracted(true);
      setAutoSpin(false);
    },
    [setSelectedCampusId, onSelectNode]
  );

  const stepChapter = (dir: -1 | 1) => {
    if (flagships.length === 0) return;
    const curIdx = Math.max(
      0,
      flagships.findIndex((n) => n.id === (selectedCampusId ?? flagships[0].id))
    );
    const nextIdx = (curIdx + dir + flagships.length) % flagships.length;
    selectChapterById(flagships[nextIdx].id);
  };

  const triggerAcousticPulse = () => {
    setHasInteracted(true);
    motionStore.pulseImpulse = 1;
    window.clearInterval(pulseTimerRef.current);
    let step = 0;
    pulseTimerRef.current = window.setInterval(() => {
      step += 1;
      const env = Math.sin((step / 18) * Math.PI);
      motionStore.voiceEnergy = Math.max(0, env * 0.9);
      if (step >= 18) {
        motionStore.voiceEnergy = 0;
        window.clearInterval(pulseTimerRef.current);
      }
    }, 85);
  };

  const handleResetView = () => {
    controlsRef.current?.reset();
    setAutoSpin(true);
    setUserDragging(false);
    motionStore.pulseImpulse = 0.65;
  };

  const fallback = <StaticObservatory nodes={placed} selectedId={activeChapter?.id ?? null} />;

  return (
    <div
      ref={wrapperRef}
      className={cn(
        'w-full overflow-hidden rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]',
        className
      )}
    >
      {/* Top Architectural Instrument Bar (Never overlaps 3D sculpture) */}
      {showControlsOverlay ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 sm:px-4">
          <div className="flex items-center gap-2">
            <Radio className="h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
            <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text)]">
              {compact ? '3D Acoustic Resonance' : 'Civic Resonance Observatory · 45 Chapters'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={triggerAcousticPulse}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
            >
              <Waves className="h-3 w-3 text-[var(--color-accent)]" />
              Pulse
            </button>
            {webgl ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setAutoSpin((v) => !v);
                    setHasInteracted(true);
                  }}
                  aria-label={autoSpin ? 'Pause orbit spin' : 'Resume orbit spin'}
                  title={autoSpin ? 'Pause spin' : 'Resume spin'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]"
                >
                  {autoSpin ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleResetView}
                  aria-label="Reset 3D camera"
                  title="Reset camera"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Unobstructed Interactive 3D Viewport */}
      <div
        className={cn(
          'relative w-full overflow-hidden bg-[var(--color-surface-muted)]',
          webgl && 'cursor-grab active:cursor-grabbing',
          heightClassName
        )}
      >
        <div className="absolute inset-0">
          {webgl ? (
            <SceneErrorBoundary fallback={fallback}>
              <Canvas
                dpr={[1, 2]}
                frameloop={visible ? 'always' : 'never'}
                camera={{ position: compact ? COMPACT_CAM : DEFAULT_CAM, fov: 38 }}
                gl={{
                  antialias: true,
                  alpha: true,
                  powerPreference: 'high-performance',
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.05,
                }}
                onPointerMissed={() => setHoveredId(null)}
                aria-label="Interactive 3D campus chapter resonance observatory"
              >
                <ambientLight intensity={theme === 'light' ? 0.65 : 0.42} />
                <directionalLight position={[4, 5, 5]} intensity={1.85} color="#fff7ee" />
                <directionalLight position={[-4, -2, 3]} intensity={0.65} color="#cfe9de" />
                <Suspense fallback={null}>
                  <Environment resolution={256} frames={1}>
                    <Lightformer form="rect" intensity={2.4} position={[0, 4, 4]} scale={[8, 2.5, 1]} color="#fff5ea" />
                    <Lightformer form="ring" intensity={1.5} position={[-4, 1, 2]} scale={3} color="#ffd0be" />
                    <Lightformer form="rect" intensity={1.2} position={[4, -1, 3]} scale={[3, 5, 1]} color="#bfe9d8" />
                  </Environment>
                </Suspense>
                <AgoraBackdrop theme={theme} />
                <GlobeAssembly
                  nodes={placed}
                  theme={theme}
                  audience={audience}
                  selectedId={activeChapter?.id ?? null}
                  hoveredId={hoveredId}
                  autoSpin={autoSpin}
                  userDragging={userDragging}
                  onHover={setHoveredId}
                  onSelect={selectChapterById}
                />
                <ContactShadows
                  position={[0, -1.65, 0]}
                  opacity={theme === 'light' ? 0.22 : 0.42}
                  scale={5.2}
                  blur={2.5}
                  far={3.5}
                  frames={1}
                />
                <OrbitControls
                  ref={controlsRef}
                  makeDefault
                  enablePan={false}
                  enableZoom={false}
                  enableDamping
                  dampingFactor={0.075}
                  rotateSpeed={0.78}
                  onStart={() => {
                    setUserDragging(true);
                    setHasInteracted(true);
                  }}
                  onEnd={() => setUserDragging(false)}
                />
              </Canvas>
            </SceneErrorBoundary>
          ) : (
            fallback
          )}
        </div>

        {/* Whisper-quiet usage hint that fades out once user interacts */}
        {webgl && !hasInteracted && !compact ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <span className="rounded-full border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-surface)_88%,transparent)] px-3 py-1 font-mono-tabular text-[10px] tracking-[0.06em] text-[var(--color-text-muted)] backdrop-blur-sm">
              Drag anywhere to orbit · Click any beacon
            </span>
          </div>
        ) : null}
      </div>

      {/* Integrated Bottom Chapter Stepper + Acoustic Telemetry Strip */}
      {showControlsOverlay && !compact && activeChapter ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-3 sm:px-4">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => stepChapter(-1)}
                aria-label="Previous campus chapter"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text)] transition-colors hover:border-[var(--color-text-muted)]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => stepChapter(1)}
                aria-label="Next campus chapter"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text)] transition-colors hover:border-[var(--color-text-muted)]"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text)]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                <span className="truncate">{activeChapter.name}</span>
              </p>
              <p className="truncate text-xs text-[var(--color-text-muted)]">
                {activeChapter.city} · {activeChapter.members.toLocaleString('en-IN')} builders
                {activeChapter.lead ? ` · Lead: ${activeChapter.lead}` : ''}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {/* Live Resonance Mini-Bar */}
            <div className="hidden w-24 space-y-1 sm:block">
              <div className="flex items-center justify-between font-mono-tabular text-[9px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                <span>Resonance</span>
                <span ref={energyTextRef} className="text-[var(--color-text)]">
                  00%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                <div
                  ref={energyBarRef}
                  className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-75"
                  style={{ width: '8%' }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (onJoinChapter) onJoinChapter(activeChapter);
                else openOnboarding(`chapter-${activeChapter.id}`);
              }}
              className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
            >
              Join Chapter
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default ResonanceObservatory;
