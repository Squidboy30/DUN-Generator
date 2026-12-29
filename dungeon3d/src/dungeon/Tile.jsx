import * as THREE from 'three'
import { useMemo, useLayoutEffect } from 'react'
import { useTexture } from '@react-three/drei'
import { SQ, tileUrl, footprint, openingsFor } from './tileArt.js'

export const WALL_H = 1.4
export const WALL_T = 0.14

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
  // tiles reusing the same scan. Walls get a second clone of the same image,
  // so each tile's walls match its own floor art.
  const floor = useMemo(() => shared.clone(), [shared])
  const wall = useMemo(() => shared.clone(), [shared])

  useLayoutEffect(() => {
    // Source art is 50px per square. tryPlace() already resolves orientation
    // into w/h, so compare the scan against the placed footprint, not sz.
    const iw = Math.round(shared.image.width / SQ)
    const ih = Math.round(shared.image.height / SQ)
    const transposed = iw !== ih && iw === h && ih === w
    // rot is absent on procedurally placed tiles; builder-imported ones carry it.
    const extra = ((placed.rot || 0) % 4) * (Math.PI / 2)

    floor.colorSpace = THREE.SRGBColorSpace
    floor.anisotropy = 8
    floor.center.set(0.5, 0.5)
    floor.rotation = (transposed ? Math.PI / 2 : 0) + extra
    floor.needsUpdate = true

    wall.colorSpace = THREE.SRGBColorSpace
    wall.anisotropy = 4
    wall.wrapS = wall.wrapT = THREE.RepeatWrapping
    wall.repeat.set(0.5, 0.34)
    wall.needsUpdate = true
  }, [floor, wall, shared, w, h, placed.rot])

  const segs = useMemo(
    () => wallSegments(w, h, openingsFor(placed, connections)),
    [placed, connections, w, h]
  )

  return (
    <group position={[placed.gx, 0, placed.gy]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[w / 2, 0, h / 2]} receiveShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={floor} roughness={0.95} />
      </mesh>

      {segs.map(([x, z, horiz], i) => (
        <mesh key={i} position={[x, WALL_H / 2, z]} castShadow receiveShadow>
          <boxGeometry args={horiz ? [1, WALL_H, WALL_T] : [WALL_T, WALL_H, 1]} />
          <meshStandardMaterial map={wall} color="#8e867a" roughness={1} />
        </mesh>
      ))}

      <pointLight
        position={[w / 2, 1.7, h / 2]}
        color="#ffb257"
        intensity={Math.max(w, h) * 3.4}
        distance={Math.max(w, h) * 3.4}
        decay={2}
      />
    </group>
  )
}
