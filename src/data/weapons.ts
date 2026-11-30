export type WeaponFormId =
  | 'void_fists'
  | 'aura_longsword'
  | 'abyssal_scythe'
  | 'aegis_shield'
  | 'twin_blades';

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
  void_fists: {
    id: 'void_fists',
    name: 'Void Fists',
    thaiName: 'หมัด',
    normalAnimSet: 'anim_fists_4hit',
    comboHits: 4,
    damageScale: 0.78,
    speedScale: 1.5,
    reachX: 44,
    poisePerHit: 20,
    staminaCost: 9,
    description: 'Ultra-fast close-quarters void strikes with crisp impact and high stagger rhythm.',
  },
  aura_longsword: {
    id: 'aura_longsword',
    name: 'Void Longsword',
    thaiName: 'ดาบยาว',
    normalAnimSet: 'anim_longsword_3hit',
    comboHits: 3,
    damageScale: 1.0,
    speedScale: 1.0,
    reachX: 70,
    poisePerHit: 24,
    staminaCost: 14,
    description: 'Balanced 3-hit slash cadence with clean reach and smooth recovery.',
  },
  abyssal_scythe: {
    id: 'abyssal_scythe',
    name: 'Abyssal Great Scythe',
    thaiName: 'เคียวใหญ่',
    normalAnimSet: 'anim_scythe_2hit',
    comboHits: 2,
    damageScale: 1.58,
    speedScale: 0.75,
    reachX: 98,
    poisePerHit: 48,
    staminaCost: 24,
    description: 'Wide sweeping reap arcs that pull/cleave foes at extended range.',
  },
  aegis_shield: {
    id: 'aegis_shield',
    name: 'Living Void Shield',
    thaiName: 'โล่',
    normalAnimSet: 'anim_shield_2hit',
    comboHits: 2,
    damageScale: 0.9,
    speedScale: 0.9,
    reachX: 52,
    poisePerHit: 42,
    staminaCost: 13,
    description: 'Heavy defensive bashes with strong guard stability and wide parry windows.',
  },
  twin_blades: {
    id: 'twin_blades',
    name: 'Twin Void Blades',
    thaiName: 'ดาบคู่',
    normalAnimSet: 'anim_twin_blades_5hit',
    comboHits: 5,
    damageScale: 0.65,
    speedScale: 1.4,
    reachX: 54,
    poisePerHit: 14,
    staminaCost: 10,
    description: 'Relentless 5-hit dual-blade flurries weaving rapid slashes and dodge-cancels.',
  },
};

export const WEAPON_FORM_ORDER: WeaponFormId[] = [
  'void_fists',
  'aura_longsword',
  'abyssal_scythe',
  'aegis_shield',
  'twin_blades',
];
