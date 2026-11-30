export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Facing = 1 | -1;

export type PlayerState =
  | 'idle'
  | 'run'
  | 'jump'
  | 'fall'
  | 'roll'
  | 'attack_light_1'
  | 'attack_light_2'
  | 'attack_light_3'
  | 'attack_heavy'
  | 'parry'
  | 'cast_spell'
  | 'heal'
  | 'hurt'
  | 'dead';

export type EnemyState =
  | 'idle'
  | 'patrol'
  | 'chase'
  | 'windup'
  | 'attack'
  | 'recover'
  | 'staggered'
  | 'dead';

export type SpellId = 'ember_bolt' | 'arcane_crescent' | 'aegis_ward' | 'soul_tempest';

export interface SpellDefinition {
  id: SpellId;
  name: string;
  thaiName: string;
  manaCost: number;
  staminaCost: number;
  cooldown: number;
  castWindup: number;
  castRecovery: number;
  damageMultiplier: number;
  poiseDamage: number;
  color: string;
  glowColor: string;
  description: string;
}

export interface PlayerAttributes {
  vitality: number;     // Increases Max HP
  endurance: number;    // Increases Max Stamina & Stamina Regen
  strength: number;     // Increases Sword Damage & Poise Break
  intelligence: number; // Increases Max Mana & Spell Damage
}

export interface DroppedSouls {
  amount: number;
  x: number;
  y: number;
  zoneId: string;
}

export interface SaveData {
  version: number;
  souls: number;
  level: number;
  attributes: PlayerAttributes;
  lastBonfireId: string;
  unlockedBonfires: string[];
  defeatedBosses: string[];
  droppedSouls: DroppedSouls | null;
  playTimeSeconds: number;
}

export interface PlayerTelemetry {
  dodgeCount: number;
  dodgeTowardCount: number;
  dodgeAwayCount: number;
  spellCastCount: number;
  parryAttemptCount: number;
  heavyAttackCount: number;
  lightAttackCount: number;
  avgDistanceToBoss: number;
  samples: number;
}

export interface Hitbox {
  rect: Rect;
  damage: number;
  poiseDamage: number;
  knockbackX: number;
  knockbackY: number;
  source: 'player' | 'enemy';
  isParryable: boolean;
  isMagic: boolean;
  hitIds: Set<string>;
}

export interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'stone' | 'bridge' | 'pillar' | 'boss_gate';
  oneWay?: boolean;
}

export interface BonfireDef {
  id: string;
  name: string;
  x: number;
  y: number;
}

export interface LoreTabletDef {
  id: string;
  title: string;
  text: string;
  x: number;
  y: number;
}

export interface EnemySpawnDef {
  id: string;
  archetype: 'hollow_swordsman' | 'ash_acolyte' | 'obsidian_sentinel' | 'boss_vaelor';
  x: number;
  y: number;
  patrolMinX: number;
  patrolMaxX: number;
}

export interface EnemyArchetype {
  id: EnemySpawnDef['archetype'];
  name: string;
  title?: string;
  isBoss: boolean;
  width: number;
  height: number;
  maxHp: number;
  maxPoise: number;
  moveSpeed: number;
  aggroRange: number;
  attackRange: number;
  soulReward: number;
  color: string;
  accentColor: string;
}
