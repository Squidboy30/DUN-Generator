import * as THREE from 'three'
import { useMemo, useLayoutEffect } from 'react'
import { useTexture } from '@react-three/drei'
import { SQ, tileUrl, footprint, openingsFor } from './tileArt.js'

const WALL_H = 1.4
const WALL_T = 0.14

/* One box per perimeter square, skipping squares that carry a door. */
function wallSegments (w, h, openings) {
  const segs = []
  for (let i = 0; i < w; i++) {
    if (!openings.has(`N:${i}`)) segs.push([i + 0.5, 0, true])
    if (!openings.has(`S:${i}`)) segs.push([i + 0.5, h, true])
  }
  for (let j = 0; j < h; j++) {
    if (!openings.has(`W:${j}`)) segs.push([0, j + 0.5, false])
    if (!openings.has(`E:${j}`)) segs.push([w, j + 0.5, false])
  }
  return segs
}

export default function Tile ({ placed, connections }) {
  const [w, h] = footprint(placed)
  const shared = useTexture(tileUrl(placed.tile.id))

  // useTexture caches by URL; clone so per-tile transforms don't bleed across
  // tiles that reuse the same scan.
  const tex = useMemo(() => shared.clone(), [shared])

  useLayoutEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    // Source art is 50px per square. Some corridors are stored transposed
    // against sz (24af is sz:[4,2] but the scan is 100x200 = 2x4).
    const iw = Math.round(shared.image.width / SQ)
    const ih = Math.round(shared.image.height / SQ)
    tex.center.set(0.5, 0.5)
    tex.rotation = (iw !== ih && iw === h && ih === w) ? Math.PI / 2 : 0
    tex.needsUpdate = true
  }, [tex, shared, w, h])

  const segs = useMemo(
    () => wallSegments(w, h, openingsFor(placed, connections)),
    [placed, connections, w, h]
  )

  return (
    <group position={[placed.gx, 0, placed.gy]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[w / 2, 0, h / 2]} receiveShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} roughness={0.95} />
      </mesh>

      {segs.map(([x, z, horiz], i) => (
        <mesh key={i} position={[x, WALL_H / 2, z]} castShadow receiveShadow>
          <boxGeometry args={horiz ? [1, WALL_H, WALL_T] : [WALL_T, WALL_H, 1]} />
          <meshStandardMaterial color="#3c362e" roughness={1} />
        </mesh>
      ))}

      <pointLight
        position={[w / 2, 1.7, h / 2]}
        color="#ffb257"
        intensity={Math.max(w, h) * 5.2}
        distance={Math.max(w, h) * 3.4}
        decay={2}
      />
    </group>
  )
}
