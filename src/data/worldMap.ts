import { BonfireDef, EnemySpawnDef, LoreTabletDef, Platform } from '../engine/types';

export const WORLD_WIDTH = 4400;
export const WORLD_HEIGHT = 960;
export const GROUND_Y = 740;

export const PLATFORMS: Platform[] = [
  // Main continuous floor across Ashen Outskirts -> Sunken Bridge -> Warden Sanctum
  { x: -120, y: GROUND_Y, w: 1250, h: 240, kind: 'stone' },
  // Pit gap between x=1130 and x=1270 with a bridge ledge above
  { x: 1120, y: GROUND_Y - 18, w: 170, h: 22, kind: 'bridge', oneWay: true },
  { x: 1270, y: GROUND_Y, w: 1350, h: 240, kind: 'stone' },

  // Elevated gothic ruins & traversal platforms in Zone 1 & Zone 2
  { x: 480, y: GROUND_Y - 125, w: 220, h: 24, kind: 'bridge', oneWay: true },
  { x: 760, y: GROUND_Y - 210, w: 200, h: 24, kind: 'bridge', oneWay: true },
  { x: 1520, y: GROUND_Y - 130, w: 240, h: 24, kind: 'bridge', oneWay: true },
  { x: 1840, y: GROUND_Y - 220, w: 240, h: 24, kind: 'bridge', oneWay: true },
  { x: 2150, y: GROUND_Y - 135, w: 200, h: 24, kind: 'bridge', oneWay: true },

  // Sunken Archway into Boss Sanctum
  { x: 2620, y: GROUND_Y - 24, w: 240, h: 264, kind: 'stone' },
  { x: 2860, y: GROUND_Y, w: 1540, h: 240, kind: 'stone' },

  // Boss Arena subtle stepped pillars
  { x: 3120, y: GROUND_Y - 120, w: 140, h: 20, kind: 'bridge', oneWay: true },
  { x: 3780, y: GROUND_Y - 120, w: 140, h: 20, kind: 'bridge', oneWay: true },

  // World boundaries
  { x: -80, y: 0, w: 80, h: WORLD_HEIGHT, kind: 'pillar' },
  { x: WORLD_WIDTH, y: 0, w: 80, h: WORLD_HEIGHT, kind: 'pillar' },
];

export const BONFIRES: BonfireDef[] = [
  { id: 'outskirts_shrine', name: 'Ashen Outskirts Shrine', x: 220, y: GROUND_Y },
  { id: 'catacomb_bridge', name: 'Sunken Archway Pyre', x: 2740, y: GROUND_Y - 24 },
];

export const LORE_TABLETS: LoreTabletDef[] = [
  {
    id: 'tablet_combat',
    title: 'Inscribed Blade Tablet',
    text: 'Steel claims flesh, Sorcery shatters poise. Dodge [Shift] through blades, or Parry [Q] at the spark of impact.',
    x: 340,
    y: GROUND_Y,
  },
  {
    id: 'tablet_souls',
    title: 'Epitaph of Fallen Sparks',
    text: 'Should you fall, your Souls remain as an Ember Orb where you perished. Reclaim them before falling anew.',
    x: 1410,
    y: GROUND_Y,
  },
  {
    id: 'tablet_warden',
    title: 'Warning Before the Sanctum',
    text: 'Beyond lies Vaelor, the Ashen Warden. His soul-bound mind learns how you dodge, cast, and guard.',
    x: 2830,
    y: GROUND_Y - 24,
  },
];

export const ENEMY_SPAWNS: EnemySpawnDef[] = [
  {
    id: 'hollow_1',
    archetype: 'hollow_swordsman',
    x: 680,
    y: GROUND_Y,
    patrolMinX: 540,
    patrolMaxX: 840,
  },
  {
    id: 'acolyte_1',
    archetype: 'ash_acolyte',
    x: 860,
    y: GROUND_Y - 210,
    patrolMinX: 775,
    patrolMaxX: 940,
  },
  {
    id: 'hollow_2',
    archetype: 'hollow_swordsman',
    x: 1580,
    y: GROUND_Y,
    patrolMinX: 1420,
    patrolMaxX: 1750,
  },
  {
    id: 'acolyte_2',
    archetype: 'ash_acolyte',
    x: 1960,
    y: GROUND_Y - 220,
    patrolMinX: 1855,
    patrolMaxX: 2060,
  },
  {
    id: 'sentinel_1',
    archetype: 'obsidian_sentinel',
    x: 2320,
    y: GROUND_Y,
    patrolMinX: 2100,
    patrolMaxX: 2520,
  },
  {
    id: 'boss_vaelor_1',
    archetype: 'boss_vaelor',
    x: 3680,
    y: GROUND_Y,
    patrolMinX: 3000,
    patrolMaxX: 4180,
  },
];

export const BOSS_ARENA_TRIGGER_X = 2960;
export const BOSS_ARENA_LEFT_WALL_X = 2910;
