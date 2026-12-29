/* Bridge to the existing tile art. Mirrors shared.js tileImgKey() overrides —
   that table is hand-maintained, so it is copied, not re-derived. */
const OVERRIDES = {
  '2ac':'02A_a', '2bc':'02B_a', '12ae':'12A_c',
  '01aa':'01A_a','01ba':'01B_a','02aa':'02A_a','02ba':'02B_a',
  '31aa':'31A_a','31ba':'31B_a',
}

export const SQ = 50 // source art pixels per grid square

/* '3ae' -> '03A_e' : zero-pad the number, upper-case the side, underscore the suffix */
export function tileImgKey (id) {
  if (OVERRIDES[id]) return OVERRIDES[id]
  const m = /^(\d+)([ab])(.*)$/i.exec(id)
  if (!m) return null
  const [, num, side, suffix] = m
  return `${num.padStart(2, '0')}${side.toUpperCase()}${suffix ? '_' + suffix : ''}`
}

import { INLINE_TILES } from './inlineTiles.js'

const BASE = import.meta.env.DEV ? '/tiles/' : '../../src/tiles/'
export const tileUrl = id => {
  const k = tileImgKey(id)
  if (!k) return null
  return INLINE_TILES[k] || `${BASE}${k}.jpg`
}

/* Footprint in grid squares, preferring the placement's own w/h (rotation-aware). */
export const footprint = p => [p.w ?? p.tile.sz[0], p.h ?? p.tile.sz[1]]

/* Openings on a tile's perimeter, derived from connections[] grid coords.
   Returns a Set of "<edge>:<localIndex>" e.g. "E:0". */
export function openingsFor (p, connections) {
  const [w, h] = footprint(p)
  const out = new Set()
  for (const c of connections) {
    if (c.fromId !== p.id && c.toId !== p.id) continue
    const { ex, ey } = c
    const wide = c.door === 'double-door' ? 2 : 1
    const add = (edge, i) => { for (let k = 0; k < wide; k++) out.add(`${edge}:${i + k}`) }
    if (ex === p.gx)       add('W', ey - p.gy)
    else if (ex === p.gx + w) add('E', ey - p.gy)
    if (ey === p.gy)       add('N', ex - p.gx)
    else if (ey === p.gy + h) add('S', ex - p.gx)
  }
  return out
}

/* Door placements in world coords, derived from connections[].
   recordConn() puts the edge coordinate in ex for E/W and in ey for N/S,
   with the other value being the slot along that edge. */
export function doorPlacements (placed, connections) {
  const byId = new Map(placed.map(p => [p.id, p]))
  const out = []
  connections.forEach((c, i) => {
    const from = byId.get(c.fromId)
    const to = byId.get(c.toId)
    if (!from) return
    const [w] = footprint(from)
    const wide = c.door === 'double-door' ? 2 : 1
    const vertical = c.ex === from.gx || c.ex === from.gx + w
    out.push({
      key: `d${i}`,
      vertical,
      wide,
      type: c.door || 'single-door',
      x: vertical ? c.ex : c.ex + wide / 2,
      z: vertical ? c.ey + wide / 2 : c.ey,
      lit: !!(from.revealed || (to && to.revealed)),
    })
  })
  return out
}
