import * as THREE from 'three'
import { useMemo, useLayoutEffect } from 'react'
import { Billboard, useTexture } from '@react-three/drei'

/* Scale comes from the rulebook: "a square is understood to be one inch
   long ... equate each square or inch to 2.5 centimeters". One world unit is
   one square, so a 25mm round base fills exactly one square. */
export const SQUARE_MM = 25
const BASE_MM = 25
const BASE_R = (BASE_MM / SQUARE_MM) / 2   // 0.5
const BASE_THICK = 0.055
const FIG_MM = 30                          // standee height above the base
const FIG_H = FIG_MM / SQUARE_MM           // 1.2


export default function Standee ({ x, z, url, tint = '#b9985e' }) {
  const shared = useTexture(url)
  const tex = useMemo(() => shared.clone(), [shared])
  // each cut-out is trimmed to its own alpha bounds, so take the ratio from
  // the image rather than assuming a fixed crop
  const aspect = shared.image ? shared.image.width / shared.image.height : 0.5

  useLayoutEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    tex.needsUpdate = true
  }, [tex])

  return (
    <group position={[x + 0.5, 0, z + 0.5]}>
      {/* 25mm round base */}
      <mesh position={[0, BASE_THICK / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[BASE_R, BASE_R, BASE_THICK, 28]} />
        <meshStandardMaterial color="#201c18" roughness={0.85} />
      </mesh>
      <mesh position={[0, BASE_THICK + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[BASE_R * 0.78, BASE_R, 28]} />
        <meshStandardMaterial color={tint} roughness={0.45} metalness={0.35} />
      </mesh>

      <Billboard position={[0, BASE_THICK + FIG_H / 2, 0]}>
        <mesh castShadow>
          <planeGeometry args={[FIG_H * aspect, FIG_H]} />
          <meshStandardMaterial
            map={tex}
            transparent
            alphaTest={0.12}
            roughness={1}
            side={THREE.DoubleSide}
          />
        </mesh>
      </Billboard>
    </group>
  )
}
