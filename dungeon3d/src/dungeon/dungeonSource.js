import { fixture, fixtureParty } from './fixture.js'
import raceCards from './raceCards.json'
import { INLINE_CARDS } from './inlineTiles.js'

const DUNGEON_KEY = 'dun_dungeon3d'
const FIGURE_BASE = import.meta.env.DEV ? '/figures/races/' : '../../src/figures/races/'

const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch { return null } }

/* The dungeon generator writes its in-memory state under DUNGEON_KEY.
   Falls back to the fixture so the module stands alone during development. */
export function loadDungeon () {
  const d = read(DUNGEON_KEY)
  if (d && Array.isArray(d.placed) && d.placed.length) return { ...d, source: 'generator' }
  return { ...fixture, source: 'fixture' }
}

/* Heroes live in party.html's own storage; resolved here rather than widening
   the generator's change. Falls back to the race card when no portrait is set. */
export function loadParty () {
  const parties = read('dun_parties_v2') || []
  const heroes = read('dun_heroes_v2') || read('dun_heroes') || []
  if (!parties.length || !heroes.length) {
    return fixtureParty.map(h => ({ name: h.name, url: heroFace(h) })).filter(h => h.url)
  }

  let activeId = ''
  try { activeId = localStorage.getItem('dun_active_party') || '' } catch {}
  const party = parties.find(p => p.id === activeId) || parties[0]
  if (!party || !Array.isArray(party.heroIds)) return []

  return party.heroIds
    .map(id => heroes.find(h => h.id === id))
    .filter(Boolean)
    .map(h => ({ name: h.name, url: heroFace(h) }))
    .filter(h => h.url)
}

/* The figure cut from the race card (see dungeon3d/tools/extract_figures.py). */
function heroFace (h) {
  const r = raceCards[String(h.raceId)]
  if (!r) return null
  return INLINE_CARDS[`races/${r.card}`] || `${FIGURE_BASE}${r.card}.png`
}
