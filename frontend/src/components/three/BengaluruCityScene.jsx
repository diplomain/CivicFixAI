import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { MapPin, Sparkles, Activity, CheckCircle2, Volume2, VolumeX } from "lucide-react";

const PREVIEW_VIDEO_SRC = "/video1.mp4";

function hasWebGL() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

/** Deterministic PRNG so the Bengaluru city skyline looks crisp and consistent across renders */
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CITY_MARKERS = [
  { id: "majestic", label: "Majestic Central Hub", pos: [0, 2.7, 0], color: "#00D9FF", stat: "Civic Command Core" },
  { id: "indiranagar", label: "Indiranagar Ward 76", pos: [5.4, 2.2, -3.2], color: "#00D69A", stat: "Active Field Grid" },
  { id: "koramangala", label: "Koramangala Ward 84", pos: [-4.8, 2.4, 3.6], color: "#247BFF", stat: "Smart Drainage Sector" },
  { id: "whitefield", label: "Whitefield Tech Corridor", pos: [6.2, 3.1, 4.4], color: "#9874FF", stat: "ITPL Infrastructure" },
];

function InstancedSkyscrapers({ count = 90, reducedMotion = false }) {
  const meshRef = useRef();
  const windowRef = useRef();

  const buildings = useMemo(() => {
    const rand = mulberry32(2026);
    const list = [];
    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 2.8 + rand() * 11.5;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      // Keep central arterial road avenues clear
      if (Math.abs(x) < 1.1 || Math.abs(z) < 1.1) continue;
      const w = 0.55 + rand() * 0.9;
      const d = 0.55 + rand() * 0.9;
      const h = 1.0 + rand() * 4.4 * (1 - radius / 18);
      const isCyan = rand() > 0.45;
      list.push({ x, z, w, d, h, isCyan, phase: rand() * Math.PI * 2 });
    }
    return list;
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    if (!meshRef.current || !windowRef.current) return;
    buildings.forEach((b, idx) => {
      dummy.position.set(b.x, b.h / 2, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(idx, dummy.matrix);

      // Glowing crown/window strip
      dummy.position.set(b.x, b.h - 0.12, b.z);
      dummy.scale.set(b.w * 1.02, 0.08, b.d * 1.02);
      dummy.updateMatrix();
      windowRef.current.setMatrixAt(idx, dummy.matrix);

      color.set(b.isCyan ? "#00D9FF" : "#247BFF");
      windowRef.current.setColorAt(idx, color);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    windowRef.current.instanceMatrix.needsUpdate = true;
    if (windowRef.current.instanceColor) windowRef.current.instanceColor.needsUpdate = true;
  }, [buildings, dummy, color]);

  useFrame(({ clock }) => {
    if (reducedMotion || !windowRef.current) return;
    const t = clock.getElapsedTime();
    // Subtle breathing illumination of city crown bands
    windowRef.current.material.emissiveIntensity = 0.75 + Math.sin(t * 1.4) * 0.2;
  });

  return (
    <group>
      <instancedMesh ref={meshRef} args={[null, null, buildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#0A142D" metalness={0.65} roughness={0.28} />
      </instancedMesh>
      <instancedMesh ref={windowRef} args={[null, null, buildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#00D9FF"
          emissive="#247BFF"
          emissiveIntensity={0.85}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

function CubbonParkTrees({ count = 42 }) {
  const ref = useRef();
  const trees = useMemo(() => {
    const rand = mulberry32(77);
    const items = [];
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = 1.8 + rand() * 3.2;
      const x = Math.cos(a) * r - 2.6;
      const z = Math.sin(a) * r - 2.4;
      if (Math.abs(x) < 1.0 || Math.abs(z) < 1.0) continue;
      items.push({ x, z, s: 0.22 + rand() * 0.18 });
    }
    return items;
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    if (!ref.current) return;
    trees.forEach((tr, idx) => {
      dummy.position.set(tr.x, tr.s * 1.2, tr.z);
      dummy.scale.set(tr.s, tr.s * 1.35, tr.s);
      dummy.updateMatrix();
      ref.current.setMatrixAt(idx, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [trees, dummy]);

  return (
    <instancedMesh ref={ref} args={[null, null, trees.length]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#00D69A" emissive="#059669" emissiveIntensity={0.25} roughness={0.6} />
    </instancedMesh>
  );
}

function TrafficPulses({ reducedMotion = false }) {
  const ref = useRef();
  const lanes = useMemo(
    () => [
      { axis: "x", z: 0.35, dir: 1, speed: 3.4, offset: 0, color: "#00D9FF" },
      { axis: "x", z: -0.35, dir: -1, speed: 2.9, offset: 4, color: "#FFB648" },
      { axis: "z", x: 0.35, dir: 1, speed: 3.1, offset: 2, color: "#00D9FF" },
      { axis: "z", x: -0.35, dir: -1, speed: 2.6, offset: 7, color: "#9874FF" },
      { axis: "x", z: 0.35, dir: 1, speed: 3.8, offset: 9, color: "#00D69A" },
      { axis: "z", x: -0.35, dir: -1, speed: 3.2, offset: 12, color: "#00D9FF" },
    ],
    []
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    lanes.forEach((l, i) => {
      const travel = ((t * l.speed + l.offset) % 24) - 12;
      if (l.axis === "x") {
        dummy.position.set(travel * l.dir, 0.08, l.z);
        dummy.scale.set(0.45, 0.06, 0.12);
      } else {
        dummy.position.set(l.x, 0.08, travel * l.dir);
        dummy.scale.set(0.12, 0.06, 0.45);
      }
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[null, null, lanes.length]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#00D9FF" toneMapped={false} />
    </instancedMesh>
  );
}

function AtmosphericParticles({ count = 120, reducedMotion = false }) {
  const pointsRef = useRef();
  const positions = useMemo(() => {
    const rand = mulberry32(999);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (rand() - 0.5) * 24;
      arr[i * 3 + 1] = 0.6 + rand() * 7;
      arr[i * 3 + 2] = (rand() - 0.5) * 24;
    }
    return arr;
  }, [count]);

  useFrame(({ clock }) => {
    if (reducedMotion || !pointsRef.current) return;
    pointsRef.current.rotation.y = clock.getElapsedTime() * 0.025;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.07} color="#00D9FF" transparent opacity={0.65} sizeAttenuation />
    </points>
  );
}

function CivicDomeLandmark() {
  const ringRef = useRef();
  useFrame(({ clock }) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = clock.getElapsedTime() * 0.35;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Vidhana Soudha inspired civic platform */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[1.25, 1.45, 0.6, 8]} />
        <meshStandardMaterial color="#132247" metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <sphereGeometry args={[0.72, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#247BFF" emissive="#00D9FF" emissiveIntensity={0.45} metalness={0.7} roughness={0.2} />
      </mesh>
      {/* Holographic orbital radar ring */}
      <mesh ref={ringRef} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.65, 1.78, 48]} />
        <meshBasicMaterial color="#00D9FF" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function CameraRig({ scrollProgress = 0, reducedMotion = false }) {
  const { camera, pointer } = useThree();
  const startTime = useRef(null);

  useFrame(({ clock }) => {
    if (startTime.current === null) startTime.current = clock.getElapsedTime();
    const elapsed = clock.getElapsedTime() - startTime.current;
    // Smooth cinematic entrance in first 2.2s
    const intro = Math.min(1, elapsed / 2.2);
    const ease = 1 - Math.pow(1 - intro, 3);

    const orbitAngle = reducedMotion ? 0.45 : clock.getElapsedTime() * 0.055 + scrollProgress * 0.65;
    const baseRadius = 15.5 - ease * 3.0 + scrollProgress * 2.5;
    const targetX = Math.sin(orbitAngle) * baseRadius + (reducedMotion ? 0 : pointer.x * 1.1);
    const targetZ = Math.cos(orbitAngle) * baseRadius;
    const targetY = 9.5 - ease * 2.5 + (reducedMotion ? 0 : pointer.y * 0.6) - scrollProgress * 1.2;

    camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.05);
    camera.lookAt(0, 1.1, 0);
  });

  return null;
}

function CityMarkers3D({ onSelectMarker }) {
  return (
    <group>
      {CITY_MARKERS.map((m) => (
        <mesh
          key={m.id}
          position={m.pos}
          onClick={(e) => {
            e.stopPropagation();
            onSelectMarker(m);
          }}
        >
          <octahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color={m.color} emissive={m.color} emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export default function BengaluruCityScene({ stats, scrollProgress = 0, isMobile = false }) {
  const [webglReady, setWebglReady] = useState(true);
  const [previewVideoReady, setPreviewVideoReady] = useState(true);
  const [muted, setMuted] = useState(true);
  const [activeMarker, setActiveMarker] = useState(CITY_MARKERS[0]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setWebglReady(hasWebGL());
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    setReducedMotion(Boolean(mq?.matches));
  }, []);

  // Bengaluru Smart Grid Preview Video (`frontend/public/video1.mp4`) when present
  if (previewVideoReady) {
    return (
      <div className="relative h-[420px] sm:h-[490px] lg:h-[540px] w-full overflow-hidden rounded-3xl border border-white/16 bg-[#050817]/90 shadow-[0_30px_90px_rgba(0,217,255,0.14)] backdrop-blur-2xl">
        <video
          src={PREVIEW_VIDEO_SRC}
          poster="/img/city-street.jpg"
          autoPlay
          loop
          muted={muted}
          playsInline
          preload="metadata"
          onError={() => setPreviewVideoReady(false)}
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050817]/85 via-transparent to-[#050817]/30" />

        <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-[#0A1226]/80 px-3 py-1.5 text-xs font-bold text-cyan-300 backdrop-blur-xl">
            <Sparkles className="h-3.5 w-3.5" /> Bengaluru Smart Grid Preview
          </span>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute Bengaluru Smart Grid Preview" : "Mute Bengaluru Smart Grid Preview"}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#0A1226]/80 text-[#F5F8FF] backdrop-blur-xl hover:border-cyan-400/50 transition cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-[#0A1226]/80 px-3.5 py-2 backdrop-blur-xl shadow-lg">
              <span className="h-2 w-2 rounded-full bg-[#00D69A] animate-pulse" />
              <span className="text-[11px] font-semibold text-[#F5F8FF]">
                {stats?.loading ? "Syncing live DB..." : stats?.error ? "Telemetry offline" : `${stats?.total ?? 0} Live Tickets`}
              </span>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-semibold text-[#F5F8FF]">
            Real-time civic telemetry connected to Neon PostgreSQL
          </p>
          <span className="inline-flex items-center gap-1 rounded-2xl border border-white/15 bg-[#0A1226]/80 px-3 py-1.5 text-[11px] font-semibold text-[#00D69A] backdrop-blur-xl">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {stats?.error ? "DB Offline" : `${stats?.resolvedRate ?? 0}% Resolved`}
          </span>
        </div>
      </div>
    );
  }

  // Graceful static glass fallback when WebGL is unavailable
  if (!webglReady) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-3xl border border-white/15 bg-[#0A1226]/90 p-6 backdrop-blur-2xl shadow-2xl">
        <img
          src="/img/city-street.jpg"
          alt="Bengaluru Smart City Infrastructure"
          className="h-full w-full rounded-2xl object-cover opacity-55"
        />
        <div className="absolute inset-6 flex flex-col justify-end rounded-2xl bg-gradient-to-t from-[#050817] via-[#050817]/40 to-transparent p-5">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-3 py-1 text-[11px] font-bold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" /> Bengaluru Smart Grid Preview
          </span>
          <p className="mt-2 text-sm font-bold text-white">Real-time civic telemetry connected to Neon PostgreSQL</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[420px] sm:h-[490px] lg:h-[540px] w-full overflow-hidden rounded-3xl border border-white/16 bg-[#050817]/90 shadow-[0_30px_90px_rgba(0,217,255,0.14)] backdrop-blur-2xl">
      {/* Three.js / R3F Bengaluru Smart City Canvas */}
      <Canvas
        dpr={isMobile ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [12, 8, 12], fov: 42, near: 0.1, far: 80 }}
        gl={{ antialias: !isMobile, powerPreference: "high-performance", alpha: true }}
      >
        <color attach="background" args={["#050817"]} />
        <fog attach="fog" args={["#050817", 14, 34]} />
        <ambientLight intensity={0.45} color="#AAB8D0" />
        <directionalLight position={[10, 18, 10]} intensity={1.1} color="#00D9FF" />
        <pointLight position={[0, 4, 0]} intensity={2.2} distance={14} color="#247BFF" />
        <pointLight position={[-6, 3, -5]} intensity={1.4} distance={12} color="#9874FF" />

        {/* City ground grid & glowing arterial avenues */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#060B1D" roughness={0.85} metalness={0.2} />
        </mesh>
        <gridHelper args={[32, 32, "#247BFF", "#0E1A38"]} position={[0, 0.01, 0]} />

        {/* Cross roads */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[30, 1.3]} />
          <meshStandardMaterial color="#0B1530" roughness={0.6} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.02, 0]}>
          <planeGeometry args={[30, 1.3]} />
          <meshStandardMaterial color="#0B1530" roughness={0.6} />
        </mesh>

        <CivicDomeLandmark />
        <InstancedSkyscrapers count={isMobile ? 48 : 96} reducedMotion={reducedMotion} />
        <CubbonParkTrees count={isMobile ? 20 : 40} />
        <TrafficPulses reducedMotion={reducedMotion} />
        <AtmosphericParticles count={isMobile ? 50 : 120} reducedMotion={reducedMotion} />
        <CityMarkers3D onSelectMarker={setActiveMarker} />
        <CameraRig scrollProgress={scrollProgress} reducedMotion={reducedMotion} />
      </Canvas>

      {/* Natural Photographic Hologram Overlay (Human Smart-City Visual Storytelling) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-start justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/15 bg-[#0A1226]/75 px-3.5 py-2.5 backdrop-blur-xl shadow-lg">
          <img
            src="/img/hero.jpg"
            alt="Urban infrastructure engineer reviewing Bengaluru telemetry"
            className="h-10 w-10 rounded-xl object-cover border border-cyan-400/40"
          />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#00D9FF]">
              Bengaluru Digital Twin
            </p>
            <p className="text-xs font-bold text-[#F5F8FF]">
              {activeMarker?.label || "Central Civic Grid"}
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-white/15 bg-[#0A1226]/75 px-3.5 py-2 backdrop-blur-xl shadow-lg">
          <span className="h-2 w-2 rounded-full bg-[#00D69A] animate-pulse" />
          <span className="text-[11px] font-semibold text-[#F5F8FF]">
            {stats?.loading ? "Syncing live DB..." : stats?.error ? "Telemetry offline" : `${stats?.total ?? 0} Live Tickets`}
          </span>
        </div>
      </div>

      {/* Bottom Interactive Marker Glass Telemetry Strip */}
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3">
        <div className="pointer-events-auto flex flex-wrap gap-1.5">
          {CITY_MARKERS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveMarker(m)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur-xl transition cursor-pointer ${
                activeMarker?.id === m.id
                  ? "border-[#00D9FF]/60 bg-[#247BFF]/25 text-white shadow-md shadow-cyan-500/20"
                  : "border-white/15 bg-[#0A1226]/70 text-[#AAB8D0] hover:text-white"
              }`}
            >
              <MapPin className="h-3 w-3 text-[#00D9FF]" />
              <span>{m.label.split(" ")[0]}</span>
            </button>
          ))}
        </div>

        <div className="pointer-events-auto rounded-2xl border border-white/15 bg-[#0A1226]/80 px-3.5 py-2 backdrop-blur-xl">
          <div className="flex items-center gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#00D69A]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {stats?.error ? "DB Offline" : `${stats?.resolvedRate ?? 0}% Resolved`}
            </span>
            <span className="inline-flex items-center gap-1 text-[#AAB8D0]">
              <Activity className="h-3.5 w-3.5 text-[#00D9FF]" />
              {activeMarker?.stat}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
