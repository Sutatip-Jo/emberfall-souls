export type WeaponFormId =
  | 'aura_longsword'
  | 'void_daggers'
  | 'abyssal_greatsword'
  | 'astral_spear';

export interface WeaponNormalAttackProfile {
  id: WeaponFormId;
  name: string;
  thaiName: string;
  normalAnimSet: string;
  comboHits: number;
  damageScale: number;
  speedScale: number;
  reachX: number;
  poisePerHit: number;
  staminaCost: number;
  description: string;
}

export const WEAPON_FORMS: Record<WeaponFormId, WeaponNormalAttackProfile> = {
  aura_longsword: {
    id: 'aura_longsword',
    name: 'Void Longsword',
    thaiName: 'ดาบยาวออร่า',
    normalAnimSet: 'anim_longsword_3hit',
    comboHits: 3,
    damageScale: 1.0,
    speedScale: 1.0,
    reachX: 68,
    poisePerHit: 24,
    staminaCost: 14,
    description: 'Balanced 3-hit slash cadence with clean reach and smooth parry recovery.',
  },
  void_daggers: {
    id: 'void_daggers',
    name: 'Twin Void Daggers',
    thaiName: 'มีดคู่เงา',
    normalAnimSet: 'anim_daggers_5hit',
    comboHits: 5,
    damageScale: 0.62,
    speedScale: 1.45,
    reachX: 46,
    poisePerHit: 12,
    staminaCost: 8,
    description: 'Rapid close-range flurries with minimal recovery and fast dodge-cancels.',
  },
  abyssal_greatsword: {
    id: 'abyssal_greatsword',
    name: 'Abyssal Greatsword',
    thaiName: 'ดาบใหญ่อเวจี',
    normalAnimSet: 'anim_greatsword_2hit',
    comboHits: 2,
    damageScale: 1.65,
    speedScale: 0.72,
    reachX: 94,
    poisePerHit: 54,
    staminaCost: 26,
    description: 'Heavy sweeping arcs that shatter enemy poise and cleave multiple foes.',
  },
  astral_spear: {
    id: 'astral_spear',
    name: 'Astral Spear',
    thaiName: 'หอกดารา',
    normalAnimSet: 'anim_spear_3hit',
    comboHits: 3,
    damageScale: 0.95,
    speedScale: 1.08,
    reachX: 98,
    poisePerHit: 22,
    staminaCost: 15,
    description: 'Long linear thrusts that control spacing and punish enemy approaches.',
  },
};

export const WEAPON_FORM_ORDER: WeaponFormId[] = [
  'aura_longsword',
  'void_daggers',
  'abyssal_greatsword',
  'astral_spear',
];
