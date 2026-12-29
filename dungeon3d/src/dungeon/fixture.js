/* Development fixture shaped exactly like generator.js's in-memory state.
   Replaced by the real handoff once generator.js serialises to localStorage. */
export const fixture = {
  placed: [
    { id:'t0', tile:{ id:'24af', name:'Start Tile (Dungeon)', sz:[4,2]  }, gx:10, gy:14, rot:0, revealed:true },
    { id:'t1', tile:{ id:'21ae', name:'Dungeon Corridor 21A', sz:[6,2]  }, gx:14, gy:14, rot:0, revealed:true },
    { id:'t2', tile:{ id:'5ac',  name:'Dungeon Room 5A',      sz:[6,6]  }, gx:20, gy:12, rot:0, revealed:true },
    { id:'t3', tile:{ id:'01aa', name:'Boss Room',            sz:[8,10] }, gx:26, gy:10, rot:0, revealed:true },
  ],
  connections: [
    { fromId:'t0', toId:'t1', door:'double-door', ex:14, ey:14 },
    { fromId:'t1', toId:'t2', door:'single-door', ex:20, ey:14 },
    { fromId:'t2', toId:'t3', door:'single-door', ex:26, ey:14 },
  ],
  heroPos: { gx:11, gy:14 },
}

/* Stand-in party, used when party.html storage is empty (development only). */
export const fixtureParty = [
  { name: 'Hallan',  raceId: '10' },
  { name: 'Aerith',  raceId: '11' },
  { name: 'Borin',   raceId: '7'  },
]
