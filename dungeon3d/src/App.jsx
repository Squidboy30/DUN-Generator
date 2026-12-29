import { Suspense, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Tile from './dungeon/Tile.jsx'
import Door from './dungeon/Door.jsx'
import Standee from './dungeon/Standee.jsx'
import { footprint, doorPlacements } from './dungeon/tileArt.js'
import { loadDungeon, loadParty } from './dungeon/dungeonSource.js'

const PARTY_OFFSETS = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1]]

export default function App () {
  const dungeon = useMemo(loadDungeon, [])
  const party = useMemo(loadParty, [])
  const { placed, connections, heroPos, source } = dungeon

  const visible = useMemo(() => placed.filter(p => p.revealed), [placed])
  const doors = useMemo(
    () => doorPlacements(placed, connections).filter(d => d.lit),
    [placed, connections]
  )
  const heroes = useMemo(() => party.map((h, i) => {
    const [dx, dz] = PARTY_OFFSETS[i] || [0, 0]
    return { ...h, x: (heroPos?.gx ?? 0) + dx, z: (heroPos?.gy ?? 0) + dz }
  }), [party, heroPos])

  const { centre, span } = useMemo(() => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity
    for (const p of visible) {
      const [w, h] = footprint(p)
      x0 = Math.min(x0, p.gx); z0 = Math.min(z0, p.gy)
      x1 = Math.max(x1, p.gx + w); z1 = Math.max(z1, p.gy + h)
    }
    if (!visible.length) return { centre: [0, 0, 0], span: 20 }
    return { centre: [(x0 + x1) / 2, 0, (z0 + z1) / 2], span: Math.max(x1 - x0, z1 - z0) }
  }, [visible])

  return (
    <>
      <div id="hud">
        DUN 3D — {visible.length}/{placed.length} tiles · {doors.length} doors
        {heroes.length ? ` · ${heroes.length} heroes` : ''}
        {source === 'fixture' ? ' · fixture' : ''}
      </div>
      <Canvas
        shadows
        camera={{ position: [centre[0], span * 0.58, centre[2] + span * 0.62], fov: 45, far: 500 }}
      >
        <color attach="background" args={['#0b0b0d']} />
        {/* fog must start beyond the camera distance or it dims the whole board */}
        <fog attach="fog" args={['#0b0b0d', span * 1.9, span * 4.5]} />
        <ambientLight intensity={0.42} color="#7d8aa6" />
        <directionalLight position={[centre[0] - span, span, centre[2] - span]} intensity={0.22} color="#9fb0d0" />
        <Suspense fallback={null}>
          {visible.map(p => <Tile key={p.id} placed={p} connections={connections} />)}
          {heroes.map((h, i) => <Standee key={i} x={h.x} z={h.z} url={h.url} />)}
        </Suspense>
        {doors.map(d => <Door key={d.key} d={d} />)}
        <OrbitControls target={centre} maxPolarAngle={Math.PI / 2.15} makeDefault />
      </Canvas>
    </>
  )
}
