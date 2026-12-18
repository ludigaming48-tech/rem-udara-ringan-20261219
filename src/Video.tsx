// VIDEO 12 RINGAN — "Selang Putus, Keretanya Malah Ngerem Sendiri" (19 Des 2026).
// Mesin ringan self-contained pola video13. George + Sam,
// 15 take, rem udara Westinghouse 1869/1872, timing+audio video12 persis.
import '@fontsource/archivo-black/400.css';
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {CAPS, TAKES, TOTAL} from './timing';
export {TOTAL};

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
type V3 = [number, number, number];
const l3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pulse = (t: number, a: number, b: number, r = 0.18) => sm(cl((t - a) / r)) * (1 - sm(cl((t - b) / r)));

// ---------- tekstur painterly ----------
const texCache = new Map<string, THREE.Texture>();
function makeTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  let t = texCache.get(key); if (t) return t;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texCache.set(key, t); return t;
}
const strokes = (g: CanvasRenderingContext2D, w: number, h: number, n: number, cols: string[], seed = 0, alpha = 0.35) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[i % cols.length]; g.globalAlpha = alpha * (0.5 + rnd(seed + i) * 0.8);
    g.save(); g.translate(rnd(seed + i * 7) * w, rnd(seed + i * 11) * h); g.rotate((rnd(seed + i * 3) - 0.5) * 0.16);
    g.beginPath(); g.ellipse(0, 0, 50 + rnd(seed + i * 5) * 170, 6 + rnd(seed + i * 13) * 16, 0, 0, 7); g.fill(); g.restore();
  }
  g.globalAlpha = 1;
};
const groundTex = (base: string, cols: string[], seed: number) => makeTex('g' + base + seed, 1024, 1024, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024); strokes(g, 1024, 1024, 240, cols, seed);
});
const skyTex = (top: string, mid: string, low: string, seed: number) => makeTex('s' + top + seed, 512, 1024, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, low);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  strokes(g, 512, 1024, 90, ['#ffffff', mid, low], seed, 0.13);
});
const boardTex = (lines: string[], bg = '#274156', fg = '#f7ead2') => makeTex('b' + lines.join('|'), 1024, 512, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 512);
  strokes(g, 1024, 512, 60, ['#ffffff', '#000000'], 7, 0.08);
  g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(26, 26, 972, 460);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fs = Math.min(lines.length > 1 ? 150 : 190, 900 / (Math.max(...lines.map((x) => x.length)) * 0.74));
  g.font = `900 ${fs}px Archivo Black, Arial Black, sans-serif`;
  lines.forEach((s, i) => g.fillText(s, 512, 512 / 2 + (i - (lines.length - 1) / 2) * (fs * 1.18)));
});
const faceTex = (expr: string) => makeTex('f' + expr, 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = '#ffd9b3'; g.strokeStyle = '#14100c'; g.lineWidth = 13;
  g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#14100c';
  const ey = expr === 'wow' ? 108 : 116;
  g.beginPath(); g.arc(88, ey, 11, 0, 7); g.arc(168, ey, 11, 0, 7); g.fill();
  g.lineWidth = 10; g.lineCap = 'round'; g.beginPath();
  if (expr === 'smile') g.arc(128, 148, 42, 0.25, Math.PI - 0.25);
  else if (expr === 'wow') { g.moveTo(150, 182); g.arc(128, 182, 22, 0, 7); }
  else if (expr === 'panic') { g.moveTo(92, 196); g.quadraticCurveTo(128, 172, 164, 196); }
  else { g.moveTo(100, 182); g.quadraticCurveTo(128, 194, 156, 182); }
  g.stroke();
  if (expr === 'panic' || expr === 'wow') { // alis naik
    g.lineWidth = 9; g.beginPath();
    g.moveTo(66, 82); g.lineTo(110, 70); g.moveTo(146, 70); g.lineTo(190, 82); g.stroke();
  }
});
const glowTex = () => makeTex('glow', 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

// ---------- primitif ----------
const M = ({c, r = 0.85, e, ei = 0}: any) => (
  <meshStandardMaterial color={c} roughness={r} metalness={0.04}
    emissive={e || '#000000'} emissiveIntensity={ei} />
);
const Box = ({p, s, c, rot, tex, e, ei}: any) => (
  <mesh position={p} rotation={rot || [0, 0, 0]} castShadow receiveShadow>
    <boxGeometry args={s} />
    {tex ? <meshStandardMaterial map={tex} roughness={0.9} /> : <M c={c} e={e} ei={ei} />}
  </mesh>
);
const Cyl = ({p, r, h, c, rot, seg = 20, e, ei}: any) => (
  <mesh position={p} rotation={rot || [0, 0, 0]} castShadow receiveShadow>
    <cylinderGeometry args={[r, r, h, seg]} />
    <M c={c} e={e} ei={ei} />
  </mesh>
);
const Sph = ({p, r, c, s, e, ei}: any) => (
  <mesh position={p} scale={s || [1, 1, 1]} castShadow>
    <sphereGeometry args={[r, 20, 16]} />
    <M c={c} e={e} ei={ei} />
  </mesh>
);
const Plane = ({p, s, c, rot, tex, transparent}: any) => (
  <mesh position={p} rotation={rot || [0, 0, 0]} receiveShadow>
    <planeGeometry args={s} />
    {tex ? <meshStandardMaterial map={tex} roughness={0.95} transparent={!!transparent} side={THREE.DoubleSide} />
      : <meshStandardMaterial color={c} roughness={0.95} side={THREE.DoubleSide} />}
  </mesh>
);

// ---------- latar ----------
const Backdrop = ({sky, ground, seed = 1, sun = true, dusk = false}: any) => (
  <group>
    <Plane p={[0, 16, -46]} s={[170, 62]} tex={skyTex(sky[0], sky[1], sky[2], seed)} />
    {sun && <group position={[dusk ? -13 : 12, dusk ? 5.5 : 11.5, -44]}>
      <Sph p={[0, 0, 0]} r={dusk ? 2.6 : 2.1} c={dusk ? '#ff9a4d' : '#ffe9a8'} e={dusk ? '#ff7a2d' : '#ffd76a'} ei={0.9} s={[1, 1, 0.25]} />
    </group>}
    {[[-16, 10.5, 1.15], [7, 13, 0.9], [20, 9, 1.3], [-4, 14.5, 0.7]].map(([x, y, s]: any, i) => (
      <group key={i} position={[x, y, -43]} scale={[s, s, 1]}>
        <Sph p={[0, 0, 0]} r={1.6} c={dusk ? '#e8b7a0' : '#ffffff'} s={[1.7, 0.55, 0.3]} />
        <Sph p={[1.5, 0.35, 0]} r={1.15} c={dusk ? '#f2c9ae' : '#ffffff'} s={[1.5, 0.55, 0.3]} />
        <Sph p={[-1.6, 0.3, 0]} r={1.05} c={dusk ? '#e0a98f' : '#f4f8ff'} s={[1.4, 0.5, 0.3]} />
      </group>
    ))}
    {/* bukit 2 lapis */}
    <Plane p={[-14, 1.9, -34]} s={[80, 7]} c={dusk ? '#7a6a8a' : '#8fb8a4'} rot={[0, 0, 0.05]} />
    <Plane p={[16, 1.2, -27]} s={[85, 5]} c={dusk ? '#5f5a72' : '#6fa287'} rot={[0, 0, -0.04]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
      <planeGeometry args={[170, 95]} />
      <meshStandardMaterial map={groundTex(ground[0], ground.slice(1), seed * 13)} roughness={1} />
    </mesh>
  </group>
);
const Tree = ({p, s = 1, c = '#4e7d52'}: any) => (
  <group position={p} scale={[s, s, s]}>
    <Cyl p={[0, 0.8, 0]} r={0.14} h={1.6} c="#6b4a2f" />
    <Sph p={[0, 2.3, 0]} r={1.25} c={c} s={[1, 1.15, 1]} />
    <Sph p={[0.8, 1.8, 0.2]} r={0.85} c={c} />
    <Sph p={[-0.8, 1.9, -0.1]} r={0.8} c={c} />
  </group>
);
const Pole = ({p}: any) => (
  <group position={p}>
    <Cyl p={[0, 2.6, 0]} r={0.11} h={5.2} c="#5a4230" />
    <Box p={[0, 4.85, 0]} s={[1.7, 0.13, 0.13]} c="#5a4230" />
    <Box p={[0, 4.35, 0]} s={[1.35, 0.11, 0.11]} c="#5a4230" />
  </group>
);

// ---------- rel + arus ----------
const Track = ({len = 60, broken = false, glow = 0, p = [0, 0, 0], rotY = 0}: any) => {
  const sleepers = [];
  for (let x = -len / 2; x <= len / 2; x += 1.05) sleepers.push(x);
  const railCol = glow > 0.5 ? '#ffb84d' : '#9aa3ab';
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      <Box p={[0, 0.07, 0]} s={[len, 0.14, 3.1]} c="#8a7a68" />
      {sleepers.map((x, i) => <Box key={i} p={[x, 0.17, 0]} s={[0.42, 0.1, 2.5]} c={i % 2 ? '#6e5138' : '#7d5c40'} />)}
      {broken ? (<>
        <Box p={[-len / 4 - 0.9, 0.3, -0.75]} s={[len / 2 - 1.8, 0.17, 0.15]} c={railCol} e="#ff9a2d" ei={glow * 0.55} />
        <Box p={[len / 4 + 0.9, 0.3, -0.75]} s={[len / 2 - 1.8, 0.17, 0.15]} c="#9aa3ab" />
        <Box p={[0.1, 0.34, -0.75]} s={[1.15, 0.15, 0.14]} c="#7c858e" rot={[0, 0.28, 0.1]} />
        <Box p={[0, 0.3, 0.75]} s={[len, 0.17, 0.15]} c={railCol} e="#ff9a2d" ei={glow * 0.35} />
      </>) : (<>
        <Box p={[0, 0.3, -0.75]} s={[len, 0.17, 0.15]} c={railCol} e="#ff9a2d" ei={glow * 0.55} />
        <Box p={[0, 0.3, 0.75]} s={[len, 0.17, 0.15]} c={railCol} e="#ff9a2d" ei={glow * 0.55} />
      </>)}
    </group>
  );
};
// titik arus mengalir: pergi di rel jauh (z=-0.75) kiri->kanan, pulang di rel dekat

// ---------- kereta ----------
const Wheel = ({p, r, rot}: any) => (
  <group position={p} rotation={[0, 0, rot]}>
    <Cyl p={[0, 0, 0]} r={r} h={0.16} c="#2c3138" rot={[Math.PI / 2, 0, 0]} />
    <Box p={[0, 0, 0.1]} s={[r * 1.8, 0.11, 0.05]} c="#c8ccd2" />
    <Box p={[0, 0, 0.1]} s={[0.11, r * 1.8, 0.05]} c="#c8ccd2" />
    <Cyl p={[0, 0, 0.1]} r={r * 0.24} h={0.08} c="#8a9099" rot={[Math.PI / 2, 0, 0]} />
  </group>
);
const Train = ({p, rotY = 0, wheel = 0, body = '#7a3b2e', wagons = 1, flip = false}: any) => (
  <group position={p} rotation={[0, rotY + (flip ? Math.PI : 0), 0]}>
    {/* lokomotif menghadap +x */}
    <Box p={[0, 0.72, 0]} s={[4.6, 0.35, 1.7]} c="#33383f" />
    <Cyl p={[1.15, 1.55, 0]} r={0.72} h={2.7} c={body} rot={[0, 0, Math.PI / 2]} />
    <Cyl p={[2.52, 1.55, 0]} r={0.74} h={0.22} c="#22262c" rot={[0, 0, Math.PI / 2]} />
    <Cyl p={[2.15, 2.55, 0]} r={0.24} h={0.85} c="#22262c" />
    <Cyl p={[2.15, 3.02, 0]} r={0.36} h={0.22} c="#22262c" />
    <Sph p={[1.25, 2.32, 0]} r={0.34} c="#b08a4a" s={[1, 0.85, 1]} />
    <Box p={[-1.55, 1.85, 0]} s={[1.7, 2.1, 1.85]} c={body} />
    <Box p={[-1.55, 3.02, 0]} s={[2.0, 0.22, 2.1]} c="#4a2c22" />
    <Box p={[-1.3, 2.25, 0.94]} s={[0.85, 0.8, 0.06]} c="#ffe9b8" e="#ffca6a" ei={0.35} />
    <Sph p={[2.72, 2.15, 0]} r={0.2} c="#ffe9a8" e="#ffd76a" ei={1.6} />
    <Wheel p={[1.75, 0.55, 0.78]} r={0.55} rot={wheel} />
    <Wheel p={[1.75, 0.55, -0.78]} r={0.55} rot={wheel} />
    <Wheel p={[-0.15, 0.72, 0.78]} r={0.72} rot={wheel} />
    <Wheel p={[-0.15, 0.72, -0.78]} r={0.72} rot={wheel} />
    <Wheel p={[-1.75, 0.72, 0.78]} r={0.72} rot={wheel} />
    <Wheel p={[-1.75, 0.72, -0.78]} r={0.72} rot={wheel} />
    <Box p={[0.8, 0.72, 0.88]} s={[2.9, 0.13, 0.08]} c="#c8ccd2" />
    {Array.from({length: wagons}).map((_, i) => (
      <group key={i} position={[-5.6 - i * 4.6, 0, 0]}>
        <Box p={[0, 0.72, 0]} s={[4.2, 0.32, 1.7]} c="#33383f" />
        <Box p={[0, 1.72, 0]} s={[4.2, 1.75, 1.85]} c={i % 2 ? '#3f5a6b' : '#5d6e46'} />
        <Box p={[0, 2.72, 0]} s={[4.45, 0.2, 2.05]} c="#3a3f45" />
        {[-1.3, 0, 1.3].map((x, j) => <Box key={j} p={[x, 1.95, 0.94]} s={[0.8, 0.75, 0.06]} c="#ffe9b8" e="#ffca6a" ei={0.3} />)}
        <Wheel p={[1.45, 0.52, 0.78]} r={0.52} rot={wheel} />
        <Wheel p={[1.45, 0.52, -0.78]} r={0.52} rot={wheel} />
        <Wheel p={[-1.45, 0.52, 0.78]} r={0.52} rot={wheel} />
        <Wheel p={[-1.45, 0.52, -0.78]} r={0.52} rot={wheel} />
      </group>
    ))}
  </group>
);

// ---------- tokoh stickman datar ----------
type Pose = {aL: number; aR: number; fL: number; fR: number; lL: number; lR: number; lean: number; bob: number; head: number; expr: string};
const poseOf = (act: string, t: number): Pose => {
  const s = Math.sin;
  const base: Pose = {aL: 0.25, aR: -0.25, fL: 0.25, fR: -0.25, lL: 0.14, lR: -0.14, lean: 0, bob: s(t * 2.2) * 0.02, head: 0, expr: 'normal'};
  switch (act) {
    case 'pointR': return {...base, aR: -1.95, fR: -0.1, lean: 0.06, expr: 'smile'};
    case 'pointUp': return {...base, aR: -2.75, fR: -0.15, head: -0.22, expr: 'wow'};
    case 'shade': return {...base, aR: -2.5, fR: -1.5, head: -0.12, lean: 0.1};
    case 'panic': return {...base, aL: 2.6 + s(t * 13) * 0.55, aR: -2.6 + s(t * 13 + 2) * 0.55, fL: 0.4, fR: -0.4, bob: Math.abs(s(t * 6.5)) * 0.13, expr: 'panic'};
    case 'telegraph': return {...base, aR: -1.15, fR: -0.55 + (s(t * 17) > 0 ? 0.3 : 0), aL: 0.55, fL: 0.7, lean: 0.14, expr: 'smile'};
    case 'kneel': return {...base, lL: 1.35, lR: -0.25, bob: -0.52, lean: 0.34, aR: -1.5, fR: -0.35, aL: 0.5, fL: 0.5};
    case 'connect': return {...base, lean: 0.3, aR: -1.45, fR: -0.3 + s(t * 5) * 0.12, aL: 0.75, fL: 0.65, expr: 'smile'};
    case 'thumbs': return {...base, aR: -2.35, fR: -0.55, expr: 'smile', bob: Math.abs(s(t * 3.4)) * 0.05};
    case 'stop': return {...base, aR: -1.62, fR: -0.05, aL: 0.9, fL: 0.3, lean: -0.05, expr: 'panic'};
    case 'shrug': return {...base, aL: 1.15, aR: -1.15, fL: 1.15, fR: -1.15, head: 0.14, expr: 'wow'};
    case 'wave': return {...base, aR: -2.8, fR: -0.25 + s(t * 7) * 0.5, expr: 'smile'};
    case 'walk': { const w = s(t * 7.5); return {...base, lL: w * 0.62, lR: -w * 0.62, aL: w * 0.55, aR: -w * 0.55, fL: 0.3, fR: -0.3, bob: Math.abs(s(t * 7.5)) * 0.06, lean: 0.08}; }
    case 'run': { const w = s(t * 11); return {...base, lL: w * 0.95, lR: -w * 0.95, aL: w * 0.9, aR: -w * 0.9, fL: 0.9, fR: -0.9, bob: Math.abs(s(t * 11)) * 0.11, lean: 0.2, expr: 'panic'}; }
    case 'flag': return {...base, aR: -2.5, fR: -0.2 + s(t * 9) * 0.45, expr: 'panic', bob: Math.abs(s(t * 5)) * 0.07};
    case 'celebrate': return {...base, aL: 2.85, aR: -2.85, fL: 0.2, fR: -0.2, bob: Math.abs(s(t * 5.2)) * 0.16, expr: 'smile'};
    case 'crank': { const w = t * 5.5; return {...base, aR: -1.5 + Math.sin(w) * 0.75, fR: -0.5 + Math.cos(w) * 0.55, aL: 0.9 + Math.sin(w + 3.14) * 0.6, fL: 0.5, lean: 0.16, bob: Math.abs(Math.sin(w)) * 0.05, expr: 'panic'}; }
    case 'lever': return {...base, aR: -1.25, fR: -0.35, aL: 1.05, fL: 0.45, lean: 0.22, expr: 'smile'};
    case 'wow': return {...base, aL: 2.2, aR: -2.2, fL: 0.5, fR: -0.5, bob: Math.abs(s(t * 5)) * 0.1, expr: 'wow'};
    case 'lookUp': return {...base, head: -0.3, aL: 0.45, aR: -0.45, expr: 'wow'};
    default: return base;
  }
};
const Limb = ({p, ang, len, w, c, child}: any) => (
  <group position={p} rotation={[0, 0, ang]}>
    <mesh position={[0, -len / 2, 0]} castShadow>
      <boxGeometry args={[w, len, 0.07]} />
      <meshStandardMaterial color={c} roughness={0.85} />
    </mesh>
    <group position={[0, -len, 0]}>{child}</group>
  </group>
);
const Person = ({p, rotY = 0, s = 1, who = 'george', act = 'idle', t = 0}: any) => {
  const pose = poseOf(act, t);
  const will = who === 'george';
  const coat = will ? '#4a3428' : '#2e6e8e';
  const pants = will ? '#33302e' : '#5a4632';
  const torso = new THREE.Shape();
  torso.moveTo(-0.34, 0); torso.lineTo(0.34, 0); torso.lineTo(0.27, -0.78); torso.lineTo(-0.27, -0.78); torso.closePath();
  return (
    <group position={p} rotation={[0, rotY, 0]} scale={[s*1.18, s*1.18, s*1.18]}>
      <group position={[0, 1.55 + pose.bob, 0]} rotation={[0, 0, pose.lean]}>
        {/* kaki */}
        <Limb p={[-0.16, -0.72, -0.02]} ang={pose.lL} len={0.44} w={0.13} c={pants}
          child={<Limb p={[0, 0, 0]} ang={pose.lL > 0 ? -pose.lL * 0.55 : 0.08} len={0.39} w={0.115} c={pants}
            child={<Box p={[0.09, -0.03, 0]} s={[0.3, 0.1, 0.09]} c="#241a12" />} />} />
        <Limb p={[0.16, -0.72, 0.02]} ang={pose.lR} len={0.44} w={0.13} c={pants}
          child={<Limb p={[0, 0, 0]} ang={pose.lR < 0 ? -pose.lR * 0.55 : 0.08} len={0.39} w={0.115} c={pants}
            child={<Box p={[0.09, -0.03, 0]} s={[0.3, 0.1, 0.09]} c="#241a12" />} />} />
        {/* badan: outline hitam + kostum */}
        <mesh position={[0, 0.02, -0.025]} scale={[1.14, 1.07, 1]}>
          <shapeGeometry args={[torso]} /><meshBasicMaterial color="#14100c" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <shapeGeometry args={[torso]} /><meshStandardMaterial color={coat} roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
        {will
          ? <Box p={[0, -0.12, 0.03]} s={[0.62, 0.17, 0.05]} c="#c0392b" /> /* syal merah George */
          : <Box p={[0, -0.4, 0.03]} s={[0.56, 0.13, 0.05]} c="#f7ead2" />}
        {/* lengan */}
        <Limb p={[-0.34, -0.08, -0.01]} ang={pose.aL} len={0.46} w={0.115} c="#14100c"
          child={<Limb p={[0, 0, 0]} ang={pose.fL} len={0.42} w={0.1} c="#14100c"
            child={<Sph p={[0, -0.04, 0]} r={0.1} c="#ffd9b3" s={[1, 1, 0.55]} />} />} />
        <Limb p={[0.34, -0.08, 0.03]} ang={pose.aR} len={0.46} w={0.115} c="#14100c"
          child={<Limb p={[0, 0, 0]} ang={pose.fR} len={0.42} w={0.1} c="#14100c"
            child={<Sph p={[0, -0.04, 0]} r={0.1} c="#ffd9b3" s={[1, 1, 0.55]} />} />} />
        {/* kepala */}
        <group position={[0, 0.42, 0.02]} rotation={[0, 0, pose.head]}>
          <mesh>
            <circleGeometry args={[0.4, 36]} />
            <meshStandardMaterial map={faceTex(pose.expr)} transparent roughness={0.8} side={THREE.DoubleSide} />
          </mesh>
          {will && <Box p={[0, -0.38, 0.03]} s={[0.52, 0.34, 0.05]} c="#e8e2d4" />}
          {will ? (<group position={[0, 0.3, 0.01]}>
            <Box p={[0, 0, 0]} s={[0.86, 0.09, 0.1]} c="#22262c" />
            <Sph p={[0, 0.13, 0]} r={0.3} c="#2c3138" s={[1.05, 0.78, 0.5]} />
          </group>) : (<group position={[0, 0.3, 0.01]}>
            <Box p={[0.1, 0, 0]} s={[0.78, 0.09, 0.1]} c="#8a5a28" />
            <Box p={[-0.02, 0.13, 0]} s={[0.58, 0.2, 0.1]} c="#b87333" />
          </group>)}
        </group>
      </group>
    </group>
  );
};

// ---------- properti tema ----------
const Board = ({p, lines, s = 1, rotY = 0}: any) => (
  <group position={p} rotation={[0, rotY, 0]} scale={[s, s, s]}>
    <Box p={[-1.5, 1.1, -0.08]} s={[0.18, 2.2, 0.18]} c="#5a4230" />
    <Box p={[1.5, 1.1, -0.08]} s={[0.18, 2.2, 0.18]} c="#5a4230" />
    <Box p={[0, 2.55, 0]} s={[4.3, 2.15, 0.14]} c="#274156" />
    <Plane p={[0, 2.55, 0.09]} s={[4.3, 2.15]} tex={boardTex(lines)} />
  </group>
);
// ---------- properti rem udara ----------
const Puffs = ({p, t, on = 1, s = 1}: any) => on <= 0.02 ? null : (
  <group position={p} scale={[s, s, s]}>
    {[0, 1, 2, 3, 4].map((i) => {
      const u = (t * 0.9 + i / 5) % 1;
      return <mesh key={i} position={[(rnd(i * 3) - 0.5) * 0.7 + u * 0.5, u * 1.5, 0.15]}>
        <sphereGeometry args={[0.22 + u * 0.5, 14, 12]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.75 * (1 - u) * on} roughness={1} />
      </mesh>;
    })}
  </group>
);
const Hose = ({p, broken = false, t = 0}: any) => (
  <group position={p}>
    {broken ? (<>
      <Cyl p={[-0.55, -0.25, 0]} r={0.11} h={1.15} c="#22262c" rot={[0, 0, 0.85]} />
      <Cyl p={[0.55, -0.3, 0]} r={0.11} h={1.1} c="#22262c" rot={[0, 0, -0.95]} />
      <Puffs p={[0, 0.1, 0.2]} t={t} s={0.9} />
    </>) : (<>
      <Cyl p={[-0.42, -0.16, 0]} r={0.11} h={1.0} c="#22262c" rot={[0, 0, 1.15]} />
      <Cyl p={[0.42, -0.16, 0]} r={0.11} h={1.0} c="#22262c" rot={[0, 0, -1.15]} />
    </>)}
    <Cyl p={[-0.95, 0.08, 0]} r={0.16} h={0.22} c="#c8a24a" rot={[0, 0, Math.PI / 2]} />
    <Cyl p={[0.95, 0.08, 0]} r={0.16} h={0.22} c="#c8a24a" rot={[0, 0, Math.PI / 2]} />
  </group>
);
const Tank = ({p, s = 1, label = true, glow = 0}: any) => (
  <group position={p} scale={[s, s, s]}>
    <Cyl p={[0, 0, 0]} r={0.62} h={2.5} c="#3f6e8e" rot={[0, 0, Math.PI / 2]} e="#7ec3e8" ei={glow * 0.35} />
    <Sph p={[-1.25, 0, 0]} r={0.62} c="#35617d" s={[0.45, 1, 1]} />
    <Sph p={[1.25, 0, 0]} r={0.62} c="#35617d" s={[0.45, 1, 1]} />
    <Box p={[-0.8, 0, 0]} s={[0.14, 1.32, 1.32]} c="#274156" />
    <Box p={[0.8, 0, 0]} s={[0.14, 1.32, 1.32]} c="#274156" />
    {label && <Plane p={[0, 0, 0.64]} s={[1.7, 0.62]} tex={boardTex(['TANGKI'], '#274156', '#a8d8ea')} />}
  </group>
);
const Valve = ({p, shift = 0, s = 1}: any) => (
  <group position={p} scale={[s, s, s]}>
    <Box p={[0, 0, 0]} s={[1.5, 1.15, 0.95]} c="#8a5a28" />
    <Cyl p={[0, 0.78, 0]} r={0.34} h={0.5} c="#b87333" />
    <Box p={[lerp(-0.32, 0.32, sm(shift)), 0.2, 0.52]} s={[0.55, 0.72, 0.1]} c="#ffd76a" e="#ffb02d" ei={0.5} />
    <Plane p={[0, -0.38, 0.49]} s={[1.3, 0.36]} tex={boardTex(['KATUP'], '#5d3f1c', '#ffe9b8')} />
  </group>
);
const Pipe = ({p, len = 16, flow = 1, t = 0, col = '#7ec3e8'}: any) => (
  <group position={p}>
    <Cyl p={[0, 0, 0]} r={0.17} h={len} c="#39424c" rot={[0, 0, Math.PI / 2]} />
    {flow > 0.02 && Array.from({length: 18}).map((_, i) => {
      const x = -len / 2 + ((t * 4.2 * flow + i * len / 18) % len);
      return <Sph key={i} p={[x, 0, 0.2]} r={0.13} c={col} e={col} ei={1.6} />;
    })}
  </group>
);
const LeverStand = ({p, ang = 0, s = 1}: any) => (
  <group position={p} scale={[s, s, s]}>
    <Box p={[0, 0.35, 0]} s={[0.9, 0.7, 0.7]} c="#39424c" />
    <group position={[0, 0.72, 0]} rotation={[0, 0, ang]}>
      <Cyl p={[0, 0.85, 0]} r={0.09} h={1.75} c="#8a9099" />
      <Sph p={[0, 1.78, 0]} r={0.24} c="#d63a2e" />
    </group>
    <Plane p={[0, 0.35, 0.37]} s={[0.8, 0.4]} tex={boardTex(['TUAS'], '#22282f', '#f7ead2')} />
  </group>
);
const Handwheel = ({p, rot = 0, s = 1}: any) => (
  <group position={p} scale={[s, s, s]}>
    <Cyl p={[0, -0.55, 0]} r={0.1} h={1.1} c="#39424c" />
    <group position={[0, 0.1, 0.12]} rotation={[0, 0, rot]}>
      <mesh castShadow><torusGeometry args={[0.62, 0.09, 12, 36]} /><meshStandardMaterial color="#d63a2e" roughness={0.6} /></mesh>
      <Box p={[0, 0, 0]} s={[1.2, 0.1, 0.08]} c="#a82c22" />
      <Box p={[0, 0, 0]} s={[0.1, 1.2, 0.08]} c="#a82c22" />
      <Cyl p={[0, 0, 0]} r={0.16} h={0.16} c="#39424c" rot={[Math.PI / 2, 0, 0]} />
    </group>
  </group>
);
const Wagon = ({p, wheel = 0, color = '#5d6e46', tank = false, brake = 0, roof = true}: any) => (
  <group position={p}>
    <Box p={[0, 0.72, 0]} s={[4.2, 0.32, 1.7]} c="#33383f" />
    <Box p={[0, 1.72, 0]} s={[4.2, 1.75, 1.85]} c={color} />
    {roof && <Box p={[0, 2.72, 0]} s={[4.45, 0.2, 2.05]} c="#3a3f45" />}
    {[-1.3, 0, 1.3].map((x, j) => <Box key={j} p={[x, 1.95, 0.94]} s={[0.8, 0.75, 0.06]} c="#ffe9b8" e="#ffca6a" ei={0.3} />)}
    <Wheel p={[1.45, 0.52, 0.78]} r={0.52} rot={wheel} />
    <Wheel p={[1.45, 0.52, -0.78]} r={0.52} rot={wheel} />
    <Wheel p={[-1.45, 0.52, 0.78]} r={0.52} rot={wheel} />
    <Wheel p={[-1.45, 0.52, -0.78]} r={0.52} rot={wheel} />
    {tank && <Tank p={[0, 0.42, 0.95]} s={0.62} label={false} glow={0.7} />}
    {brake > 0.03 && [1.45, -1.45].map((x, j) => (
      <Box key={j} p={[x - 0.62, 0.52, 0.92]} s={[0.3, 0.85, 0.14]} c="#ffb84d" e="#ff8a2d" ei={brake * 1.1} rot={[0, 0, 0.35]} />
    ))}
  </group>
);
const BrakeUnit = ({press = 0, wheelRot = 0}: any) => {
  const shoeX = lerp(-0.15, 0.62, sm(press));
  return (<group>
    <Wheel p={[2.1, 1.55, 0]} r={1.45} rot={wheelRot} />
    <Box p={[shoeX + 0.55, 1.55, 0.22]} s={[0.42, 1.7, 0.3]} c={press > 0.7 ? '#ffb84d' : '#8a5a3a'} e="#ff8a2d" ei={press * 0.9} rot={[0, 0, 0.18]} />
    <Cyl p={[shoeX - 0.35, 1.55, 0.22]} r={0.13} h={1.5} c="#c8ccd2" rot={[0, 0, Math.PI / 2]} />
    <Cyl p={[-2.15, 1.55, 0.22]} r={0.58} h={1.9} c="#7a3b2e" rot={[0, 0, Math.PI / 2]} />
    <Plane p={[-2.15, 1.55, 0.82]} s={[1.55, 0.55]} tex={boardTex(['SILINDER'], '#4a2c22', '#ffe9b8')} />
    <Box p={[-2.15, 0.55, 0]} s={[0.3, 1.1, 0.3]} c="#39424c" />
    <Box p={[2.1, 0.25, -0.2]} s={[3.6, 0.18, 0.9]} c="#6e5138" />
  </group>);
};
const Gauge = ({p, val = 1, s = 1}: any) => (
  <group position={p} scale={[s, s, s]}>
    <Cyl p={[0, 0, 0]} r={0.72} h={0.18} c="#22262c" rot={[Math.PI / 2, 0, 0]} />
    <mesh position={[0, 0, 0.1]}><circleGeometry args={[0.6, 32]} /><meshStandardMaterial color="#f7ead2" roughness={0.8} /></mesh>
    <group position={[0, 0, 0.16]} rotation={[0, 0, lerp(2.25, -2.25, cl(val)) * -1 + 0.0]}>
      <Box p={[0, 0.3, 0]} s={[0.09, 0.62, 0.05]} c="#d63a2e" />
    </group>
    <Sph p={[0, 0, 0.18]} r={0.11} c="#22262c" s={[1, 1, 0.5]} />
  </group>
);
const Platform = ({p = [0, 0, 4.6]}: any) => (
  <group position={p}>
    <Box p={[0, 0.28, 0]} s={[34, 0.56, 3.4]} c="#b8a88e" />
    <Box p={[0, 0.58, -1.45]} s={[34, 0.06, 0.5]} c="#f2c14e" />
  </group>
);

// ---------- kamera ----------
const Cam = ({pos, look}: {pos: V3; look: V3}) => {
  const {camera} = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  return null;
};
const DAY = {sky: ['#7ec3e8', '#bfe3f2', '#fdf3d8'], ground: ['#8fbf7a', '#7ab068', '#a5d18e', '#6da35c']};
const DUSK = {sky: ['#5a5a9e', '#e8907a', '#ffd9a8'], ground: ['#7a8a5e', '#6a7a52', '#8a9a6a', '#5d6e46']};
const DAWN = {sky: ['#7a8ac4', '#f2b28a', '#ffe9c4'], ground: ['#8aa874', '#7a9864', '#9cbc84', '#6a8854']};
const FOG = {sky: ['#a8bcc4', '#ccd8dc', '#e8ecea'], ground: ['#93a88e', '#84987e', '#a3b69c', '#768a70']};

// ---------- 15 take rem udara ----------
function scene(take: number, lt: number, f: number): {cam: [V3, V3, V3, V3]; el: React.ReactNode} {
  switch (take) {
    case 0: { // selang putus, kereta berhenti sendiri
      const x = -12.5 + 13.5 * (1 - Math.exp(-lt * 0.85));
      const broken = lt > 0.85;
      return {cam: [[5.2, 3.2, 12.5], [4.3, 3.0, 11.2], [-0.8, 1.9, 0], [-0.7, 1.9, 0]], el: (<>
        <Backdrop {...DAY} seed={21} />
        <Track len={80} />
        <Train p={[x, 0.38, 0]} wheel={-x * 1.35} wagons={2} />
        <Hose p={[x - 3.15, 1.05, 0.95]} broken={broken} t={lt} />
        <Board p={[-3.4, 0, 1.4]} lines={['REM UDARA']} s={0.75} rotY={0.18} />
        <Person p={[2.9, 0, 3.7]} who="sam" act={broken ? 'pointUp' : 'lookUp'} t={lt} s={1.1} />
        <Tree p={[11, 0, -8]} s={1.7} /><Tree p={[-14, 0, -9]} s={1.5} />
      </>)};
    }
    case 1: { // kok bisa? rem bekerja terbalik
      return {cam: [[-5.2, 2.8, 10.5], [-4.3, 2.6, 9.4], [0.7, 1.9, 0], [0.7, 1.9, 0]], el: (<>
        <Backdrop {...DAY} seed={22} />
        <Track len={70} />
        <Train p={[-6.5, 0.38, -1.2]} wheel={0} wagons={1} />
        <Board p={[4.0, 0.1, -4.2]} lines={['REM', 'TERBALIK']} s={0.8} rotY={-0.12} />
        <Person p={[-1.7, 0, 3.5]} who="george" act="pointR" t={lt} s={1.15} />
        <Person p={[0.7, 0, 3.7]} who="sam" act="shrug" t={lt} s={1.08} />
        <Tree p={[11, 0, -8]} s={1.6} />
      </>)};
    }
    case 2: { // dulu: Sam lari di atap, putar roda rem satu per satu
      const runU = cl(lt / 3.4);
      const samX = lerp(-5.6, 1.7, sm(runU));
      const cranking = lt > 3.4;
      return {cam: [[0.5, 4.4, 14.5], [0.2, 4.0, 13.2], [-0.6, 2.6, 0], [-0.6, 2.6, 0]], el: (<>
        <Backdrop {...FOG} seed={23} sun={false} />
        <Track len={80} />
        <Wagon p={[-4.4, 0.38, 0]} wheel={-lt * 1.1} color="#6e5138" />
        <Wagon p={[0.2, 0.38, 0]} wheel={-lt * 1.1} color="#5d6e46" />
        <Wagon p={[4.8, 0.38, 0]} wheel={-lt * 1.1} color="#3f5a6b" />
        <Handwheel p={[-6.1, 3.55, 0.5]} rot={cranking ? 0 : lt * 0.4} s={0.8} />
        <Handwheel p={[2.15, 3.55, 0.5]} rot={cranking ? -lt * 5.5 : 0} s={0.95} />
        <Person p={[cranking ? 1.15 : samX, 3.2, 0.55]} who="sam" act={cranking ? 'crank' : 'run'} t={lt} s={1.05} />
        <Person p={[-3.4, 0, 3.8]} who="george" act="shade" t={lt} s={1.05} />
        <Tree p={[-13, 0, -8]} s={1.7} c="#5d7d63" /><Tree p={[13, 0, -8]} s={1.7} c="#5d7d63" />
      </>)};
    }
    case 3: { // 1869: satu tuas George, semua gerbong mengerem
      const pull = sm(cl((lt - 2.2) / 1.1));
      return {cam: [[6.0, 3.6, 13], [5.0, 3.3, 11.6], [-1.4, 2.0, 0], [-1.5, 2.0, 0]], el: (<>
        <Backdrop {...DAY} seed={24} />
        <Track len={80} />
        <Train p={[1.8, 0.38, 0]} wheel={-lt * (1 - pull) * 2.2} wagons={2} />
        <Wagon p={[-8.6, 0.38, 0]} wheel={0} color="#5d6e46" brake={pull} />
        <Board p={[2.9, 0, 1.0]} lines={['1869', 'REM UDARA']} s={0.75} rotY={-0.18} />
        <LeverStand p={[2.6, 0.75, 2.5]} ang={lerp(0.55, -0.6, pull)} s={1.15} />
        <Person p={[1.55, 0.55, 2.7]} who="george" act="lever" t={lt} s={1.12} />
        <Person p={[-1.9, 0, 3.8]} who="sam" act={pull > 0.6 ? 'thumbs' : 'pointR'} t={lt} s={1.08} />
        <Pipe p={[-2.5, 1.02, 1.0]} len={15} flow={pull} t={lt} />
        <Tree p={[12, 0, -9]} s={1.8} />
      </>)};
    }
    case 4: { // cacat: udara mendorong kampas ke roda
      const press = sm(cl((lt - 1.5) / 1.6));
      return {cam: [[-4.8, 2.5, 10], [-4.0, 2.3, 9.0], [0.6, 1.6, 0], [0.6, 1.6, 0]], el: (<>
        <Backdrop {...DAY} seed={25} />
        <Track len={60} />
        <BrakeUnit press={press} wheelRot={-lt * (1 - press) * 2.4} />
        <Pipe p={[-2.15, 3.15, 0.3]} len={7} flow={press} t={lt} />
        <Cyl p={[-2.15, 2.55, 0.3]} r={0.13} h={1.1} c="#39424c" />
        <Board p={[-3.8, 0, -3.2]} lines={['KAMPAS']} s={0.75} rotY={0.16} />
        <Person p={[-3.3, 0, 3.3]} who="george" act="pointR" t={lt} s={1.1} />
        <Person p={[3.6, 0, 3.5]} who="sam" act={press > 0.7 ? 'wow' : 'lookUp'} t={lt} s={1.05} />
      </>)};
    }
    case 5: { // selang putus / gerbong terlepas: rem hilang
      const sep = sm(cl(lt / 3.0));
      return {cam: [[0.5, 3.8, 15], [0.2, 3.5, 13.6], [-0.4, 1.9, 0], [-0.4, 1.9, 0]], el: (<>
        <Backdrop {...DAY} seed={26} />
        <Track len={80} />
        <Train p={[-6.2 - sep * 1.5, 0.38, 0]} wheel={-lt * 2.6} wagons={0} />
        <Wagon p={[2.2 + sep * 5.2, 0.38, 0]} wheel={-lt * 3.4} color="#3f5a6b" brake={1 - sep} />
        <Hose p={[lerp(-3.4, -0.6, sep), 1.05, 0.95]} broken={lt > 0.5} t={lt} />
        <Person p={[-1.2, 0, 3.9]} who="sam" act="panic" t={lt} s={1.12} />
        <Person p={[2.3, 0, 4.0]} who="george" act="stop" t={lt} s={1.1} />
        <Tree p={[-13, 0, -8]} s={1.6} /><Tree p={[14, 0, -9]} s={1.8} />
      </>)};
    }
    case 6: { // Westinghouse membalik logika, 1872 rem otomatis
      const flipU = sm(cl((lt - 1.6) / 1.2));
      return {cam: [[-5.6, 3.0, 11], [-4.7, 2.8, 9.9], [0.8, 2.0, 0], [0.8, 2.0, 0]], el: (<>
        <Backdrop {...DAY} seed={27} />
        <Track len={70} />
        <Board p={[3.8, 0.1, -3.8]} lines={['1872', 'REM OTOMATIS']} s={0.95} rotY={-0.12} />
        <group position={[-1.3, 2.5, 1.6]} rotation={[0, 0, lerp(0, Math.PI, flipU)]}>
          <Box p={[0, 0, 0]} s={[2.5, 0.42, 0.18]} c="#f2c14e" />
          <Box p={[1.45, 0, 0]} s={[0.85, 0.95, 0.18]} c="#f2c14e" rot={[0, 0, Math.PI / 4]} />
        </group>
        <Person p={[-2.9, 0, 3.4]} who="george" act="lever" t={lt} s={1.15} />
        <LeverStand p={[-1.75, 0, 3.2]} ang={lerp(0.6, -0.65, flipU)} s={1.1} />
        <Person p={[1.7, 0, 3.7]} who="sam" act={flipU > 0.8 ? 'celebrate' : 'pointUp'} t={lt} s={1.08} />
        <Train p={[-8.5, 0.38, -1.4]} wheel={0} wagons={1} />
        <Tree p={[12, 0, -8]} s={1.7} />
      </>)};
    }
    case 7: { // tiap gerbong tangki sendiri
      return {cam: [[-7.5, 6.5, 13.5], [-5.8, 5.6, 12], [2.2, 1.2, 0], [2.4, 1.2, 0]], el: (<>
        <Backdrop {...DAY} seed={28} />
        <Track len={80} />
        <Wagon p={[-5.2, 0.38, 0]} wheel={0} color="#5d6e46" tank />
        <Wagon p={[-0.4, 0.38, 0]} wheel={0} color="#3f5a6b" tank />
        <Wagon p={[4.4, 0.38, 0]} wheel={0} color="#7a3b2e" tank />
        <Tank p={[1.9, 1.0, 3.6]} s={1.05} glow={0.6 + Math.sin(lt * 3) * 0.3} />
        <Person p={[-1.6, 0, 3.9]} who="george" act="pointR" t={lt} s={1.12} />
        <Person p={[4.6, 0, 4.0]} who="sam" act="thumbs" t={lt} s={1.05} />
        <Tree p={[13, 0, -9]} s={1.8} /><Tree p={[-13, 0, -8]} s={1.6} />
      </>)};
    }
    case 8: { // pipa penuh menahan kampas tetap lepas
      return {cam: [[5.0, 2.6, 10.5], [4.2, 2.4, 9.4], [-0.7, 1.7, 0], [-0.7, 1.7, 0]], el: (<>
        <Backdrop {...DAY} seed={29} />
        <Track len={60} />
        <BrakeUnit press={0.06} wheelRot={-lt * 2.8} />
        <Pipe p={[0, 3.35, 0.3]} len={15} flow={1} t={lt} />
        <Board p={[-5.4, 0, -4.2]} lines={['PIPA', 'PENUH']} s={0.9} rotY={0.16} />
        <Person p={[3.9, 0, 3.4]} who="sam" act="pointUp" t={lt} s={1.1} />
        <Person p={[-3.6, 0, 3.5]} who="george" act="pointR" t={lt} s={1.08} />
      </>)};
    }
    case 9: { // masinis membuang sedikit udara
      const vent = sm(cl((lt - 1.2) / 0.8));
      return {cam: [[-4.6, 2.9, 10], [-3.8, 2.7, 9.0], [0.7, 1.9, 0], [0.7, 1.9, 0]], el: (<>
        <Backdrop {...DAY} seed={30} />
        <Track len={70} />
        <Train p={[3.6, 0.38, -1.3]} wheel={-lt * 1.6} wagons={1} />
        <LeverStand p={[0.6, 0.55, 2.6]} ang={lerp(0.55, -0.6, vent)} s={1.25} />
        <Person p={[-0.65, 0.45, 2.8]} who="george" act="lever" t={lt} s={1.15} />
        <Pipe p={[0.6, 3.3, 1.2]} len={11} flow={1 - vent * 0.7} t={lt} />
        <Puffs p={[1.9, 2.2, 2.4]} t={lt} on={vent} s={1.25} />
        <Gauge p={[3.3, 2.9, 2.2]} val={1 - vent * 0.45} s={1.05} />
        <Person p={[3.8, 0, 3.9]} who="sam" act="lookUp" t={lt} s={1.05} />
      </>)};
    }
    case 10: { // tekanan turun, katup triple bergeser
      const shift = sm(cl((lt - 1.1) / 1.0));
      return {cam: [[4.8, 2.4, 9.8], [4.0, 2.2, 8.8], [-0.8, 1.6, 0], [-0.8, 1.6, 0]], el: (<>
        <Backdrop {...DAY} seed={31} />
        <Track len={60} />
        <Pipe p={[0, 3.4, 0.2]} len={15} flow={1 - shift * 0.75} t={lt} />
        <Gauge p={[-3.9, 2.5, 1.6]} val={1 - shift * 0.5} s={1.15} />
        <Valve p={[-0.5, 1.35, 1.4]} shift={shift} s={1.45} />
        <Cyl p={[0.2, 2.85, 0.8]} r={0.13} h={1.2} c="#39424c" rot={[0.5, 0, 0]} />
        <Tank p={[4.3, 1.0, -0.6]} s={0.95} glow={shift} />
        <Person p={[-2.2, 0, 3.6]} who="sam" act="pointR" t={lt} s={1.12} />
        <Person p={[3.5, 0, 3.8]} who="george" act={shift > 0.7 ? 'thumbs' : 'pointUp'} t={lt} s={1.08} />
      </>)};
    }
    case 11: { // katup: tangki -> silinder, piston dorong kampas
      const press = sm(cl((lt - 2.4) / 1.8));
      const flowU = sm(cl((lt - 0.8) / 1.2));
      return {cam: [[-5.4, 2.8, 11.5], [-4.5, 2.6, 10.3], [0.9, 1.7, 0], [0.9, 1.7, 0]], el: (<>
        <Backdrop {...DAY} seed={32} />
        <Track len={60} />
        <Tank p={[-4.6, 2.6, -0.8]} s={1.0} glow={flowU} />
        <Valve p={[-1.9, 2.5, 0.6]} shift={flowU} s={1.25} />
        <Pipe p={[-2.1, 3.55, 0.2]} len={6.5} flow={flowU} t={lt} />
        <BrakeUnit press={press} wheelRot={-lt * (1 - press) * 2.6} />
        <Person p={[4.5, 0, 3.6]} who="george" act={press > 0.7 ? 'thumbs' : 'pointR'} t={lt} s={1.1} />
        <Person p={[-4.2, 0, 3.7]} who="sam" act="pointUp" t={lt} s={1.05} />
      </>)};
    }
    case 12: { // selang putus: semua gerbong mengerem sendiri
      const x = -11 + 12 * (1 - Math.exp(-lt * 0.75));
      const brake = sm(cl((lt - 1.6) / 1.4));
      return {cam: [[6.4, 4.2, 15], [5.2, 3.8, 13.4], [-1.6, 1.9, 0], [-1.7, 1.9, 0]], el: (<>
        <Backdrop {...DAY} seed={33} />
        <Track len={85} />
        <Train p={[x + 3.4, 0.38, 0]} wheel={-x * 1.3} wagons={0} />
        <Wagon p={[x - 1.6, 0.38, 0]} wheel={-x * 1.3} color="#5d6e46" tank brake={brake} />
        <Wagon p={[x - 6.4, 0.38, 0]} wheel={-x * 1.3} color="#3f5a6b" tank brake={brake} />
        <Hose p={[x + 0.9, 1.05, 0.95]} broken={lt > 1.2} t={lt} />
        <Board p={[-3.6, 0, 1.2]} lines={['SEMUA', 'MENGEREM']} s={0.75} rotY={0.18} />
        <Person p={[2.2, 0, 4.1]} who="sam" act={brake > 0.6 ? 'celebrate' : 'pointUp'} t={lt} s={1.12} />
        <Person p={[3.9, 0, 4.2]} who="george" act="wave" t={lt} s={1.1} />
        <Tree p={[13, 0, -9]} s={1.8} />
      </>)};
    }
    case 13: { // peron stasiun: aman bukan karena tak pernah gagal
      return {cam: [[-6.2, 3.4, 12.5], [-5.2, 3.1, 11.2], [1.0, 1.9, 0], [1.0, 1.9, 0]], el: (<>
        <Backdrop {...DAY} seed={34} />
        <Track len={80} />
        <Train p={[-3.8, 0.38, -1.1]} wheel={0} wagons={2} />
        <Platform />
        <Board p={[3.6, 0.55, 1.8]} lines={['STASIUN']} s={0.75} rotY={-0.14} />
        <Person p={[0.4, 0.56, 4.3]} who="george" act="thumbs" t={lt} s={1.14} />
        <Person p={[0.9, 0.56, 4.4]} who="sam" act="wave" t={lt} s={1.08} />
        <Tree p={[12, 0, -8]} s={1.7} />
      </>)};
    }
    default: { // 14 fajar: kegagalannya menyalakan rem
      return {cam: [[7.2, 4.0, 15], [5.8, 3.5, 13.2], [-1.5, 2.0, 0], [-1.6, 2.0, 0]], el: (<>
        <Backdrop {...DAWN} seed={35} dusk />
        <Track len={85} />
        <Train p={[0.8, 0.38, 0]} wheel={0} wagons={2} />
        <Hose p={[-2.35, 1.05, 0.95]} broken t={lt} />
        <Board p={[3.5, 0, 0.8]} lines={['REM UDARA', '1872']} s={0.8} rotY={-0.18} />
        <Person p={[-2.6, 0, 3.9]} who="george" act="wave" t={lt} s={1.14} />
        <Person p={[-0.8, 0, 4.1]} who="sam" act="celebrate" t={lt} s={1.1} />
        <Tree p={[12, 0, -9]} s={1.9} c="#4e6e52" /><Tree p={[-14, 0, -8]} s={1.6} c="#4e6e52" />
      </>)};
    }
  }
}

const Scene = ({take, lt, f}: {take: number; lt: number; f: number}) => {
  const {cam, el} = scene(take, lt, f);
  const e = sm(f);
  const look = l3(cam[2], cam[3], e); const raw = l3(cam[0], cam[1], e);
  const pos: V3 = [look[0] + (raw[0]-look[0])*1.3, look[1] + (raw[1]-look[1])*1.25 + 0.35, look[2] + (raw[2]-look[2])*1.3];
  const night = false, dusk = take === 14;
  return (<>
    <Cam pos={pos} look={look} />
    <hemisphereLight args={[night ? '#8a97c4' : '#cfe8ff', night ? '#3a4438' : '#8a9a6a', night ? 0.85 : 1.05]} />
    <directionalLight position={dusk ? [-14, 9, 12] : [12, 18, 14]} intensity={night ? 0.7 : 2.1}
      color={dusk ? '#ffb37a' : '#fff2d8'} castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-22} shadow-camera-right={22}
      shadow-camera-top={22} shadow-camera-bottom={-22} shadow-bias={-0.0004} />
    <fog attach="fog" args={[night ? '#3c4464' : dusk ? '#e8b090' : '#cfe4ee', 34, 78]} />
    {el}
  </>);
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  let take = TAKES.findIndex((a, i) => i < 15 && t >= a && t < TAKES[i + 1]);
  if (take < 0) take = 14;
  const lt = t - TAKES[take];
  const f = cl(lt / Math.max(0.01, TAKES[take + 1] - TAKES[take]));
  const cap = CAPS.find(([, a, b]) => t >= a && t < b + 0.12);
  const capK = cap ? cl((t - cap[1]) / 0.14) : 0;
  return (
    <AbsoluteFill style={{backgroundColor: '#10141c'}}>
      <Audio src={staticFile('audio-mix.wav')} />
      <ThreeCanvas width={width} height={height} camera={{fov: 50, near: 0.1, far: 220, position: [0, 3, 12]}}
        gl={{antialias: true}} shadows>
        <Scene take={take} lt={lt} f={f} />
      </ThreeCanvas>
      {/* grade + vignette */}
      <AbsoluteFill style={{pointerEvents: 'none',
        background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 58%, rgba(20,14,8,0.28) 100%)'}} />
      {cap && (
        <div style={{position: 'absolute', left: 0, right: 0, bottom: '7.5%', display: 'flex',
          justifyContent: 'center', padding: '0 6%'}}>
          <div style={{
            fontFamily: "'Archivo Black', sans-serif", fontSize: width * 0.062, lineHeight: 1.12,
            color: '#ffffff', textAlign: 'center', letterSpacing: 0.5,
            WebkitTextStroke: `${Math.max(2, width * 0.004)}px #14100c`,
            textShadow: '0 4px 0 rgba(20,16,12,0.85), 0 8px 22px rgba(0,0,0,0.45)',
            transform: `scale(${0.92 + 0.08 * sm(capK)})`, opacity: 0.35 + 0.65 * capK,
          }}>{cap[0]}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
