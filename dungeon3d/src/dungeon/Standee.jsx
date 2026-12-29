import * as THREE from 'three'
import { useMemo, useLayoutEffect } from 'react'
import { Billboard, useTexture } from '@react-three/drei'

const H = 1.26
const CARD_ASPECT = 356 / 487  // race card art is portrait

/* A card-art cut-out on a base, mirroring the physical standee on the table. */
export default function Standee ({ x, z, url, tint = '#c8a870' }) {
  const shared = useTexture(url)
  const tex = useMemo(() => shared.clone(), [shared])

  useLayoutEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    tex.needsUpdate = true
  }, [tex])
  // The whole card is shown rather than a crop: the artwork sits bottom-left
  // behind the rules text, so any crop drags the text panel in with it.

  return (
    <group position={[x + 0.5, 0, z + 0.5]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
        <circleGeometry args={[0.40, 20]} />
        <meshStandardMaterial color="#17151a" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[0.33, 0.40, 20]} />
        <meshStandardMaterial color={tint} roughness={0.45} metalness={0.35} />
      </mesh>
      <Billboard position={[0, H / 2 + 0.03, 0]}>
        <mesh castShadow>
          <planeGeometry args={[H * CARD_ASPECT, H]} />
          <meshStandardMaterial map={tex} roughness={1} side={THREE.DoubleSide} />
        </mesh>
      </Billboard>
    </group>
  )
}
