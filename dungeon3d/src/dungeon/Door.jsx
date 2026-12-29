import { WALL_H, WALL_T } from './Tile.jsx'

const FRAME = '#3a2d1e'
const PANEL = '#6b4a2a'
const IRON  = '#2a2724'

/* Built with the opening running along local Z, then turned a quarter turn
   for doors sitting on a N/S edge. */
export default function Door ({ d }) {
  const len = d.wide
  const half = len / 2
  const post = [WALL_T * 1.6, WALL_H, 0.12]

  return (
    <group position={[d.x, 0, d.z]} rotation={[0, d.vertical ? 0 : Math.PI / 2, 0]}>
      <mesh position={[0, WALL_H / 2, -half + 0.06]} castShadow>
        <boxGeometry args={post} /><meshStandardMaterial color={FRAME} roughness={1} />
      </mesh>
      <mesh position={[0, WALL_H / 2, half - 0.06]} castShadow>
        <boxGeometry args={post} /><meshStandardMaterial color={FRAME} roughness={1} />
      </mesh>
      <mesh position={[0, WALL_H - 0.08, 0]} castShadow>
        <boxGeometry args={[WALL_T * 1.6, 0.16, len]} /><meshStandardMaterial color={FRAME} roughness={1} />
      </mesh>

      <mesh position={[0, (WALL_H - 0.16) / 2, 0]} castShadow>
        <boxGeometry args={[WALL_T * 0.9, WALL_H - 0.22, len - 0.16]} />
        <meshStandardMaterial color={PANEL} roughness={0.9} />
      </mesh>

      {[0.32, 0.74].map((f, i) => (
        <mesh key={i} position={[0, (WALL_H - 0.16) * f, 0]}>
          <boxGeometry args={[WALL_T * 1.08, 0.07, len - 0.2]} />
          <meshStandardMaterial color={IRON} metalness={0.55} roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}
