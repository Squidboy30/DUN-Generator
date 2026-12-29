import { Suspense, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Tile from './dungeon/Tile.jsx'
import { footprint } from './dungeon/tileArt.js'
import { fixture } from './dungeon/fixture.js'

export default function App () {
  const { placed, connections } = fixture
  const visible = placed.filter(p => p.revealed)

  const { centre, span } = useMemo(() => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity
    for (const p of visible) {
      const [w, h] = footprint(p)
      x0 = Math.min(x0, p.gx); z0 = Math.min(z0, p.gy)
      x1 = Math.max(x1, p.gx + w); z1 = Math.max(z1, p.gy + h)
    }
    return {
      centre: [(x0 + x1) / 2, 0, (z0 + z1) / 2],
      span: Math.max(x1 - x0, z1 - z0),
    }
  }, [visible])

  return (
    <>
      <div id="hud">
        DUN 3D — {visible.length}/{placed.length} tiles revealed · {connections.length} doors
      </div>
      <Canvas
        shadows
        camera={{ position: [centre[0], span * 0.58, centre[2] + span * 0.62], fov: 45, far: 500 }}
      >
        <color attach="background" args={['#0b0b0d']} />
        {/* fog must start beyond the camera distance or it dims the whole board */}
        <fog attach="fog" args={['#0b0b0d', span * 1.9, span * 4.5]} />
        <ambientLight intensity={0.34} color="#7d8aa6" />
        <directionalLight position={[centre[0] - span, span, centre[2] - span]} intensity={0.22} color="#9fb0d0" />
        <Suspense fallback={null}>
          {visible.map(p => <Tile key={p.id} placed={p} connections={connections} />)}
        </Suspense>
        <OrbitControls target={centre} maxPolarAngle={Math.PI / 2.15} makeDefault />
      </Canvas>
    </>
  )
}
