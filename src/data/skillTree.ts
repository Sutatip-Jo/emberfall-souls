import { WeaponFormId } from './weapons';

/**
 * Merge Tier (1, 2, 3) defines the SLOT POSITION in the Ultimate Merge chain,
 * NOT raw power level:
 * - Tier 1: Opener / Positioning
 * - Tier 2: Bridge / Amplifier
 * - Tier 3: Finisher / Payoff
 */
export type MergeTier = 1 | 2 | 3;

export interface SkillNodeDef {
  id: string;
  name: string;
  thaiName: string;
  weaponForm: WeaponFormId; // Strict 1 Weapon Form : Many Skills mapping
  tier: MergeTier;
  animationId: string;
  baseDuration: number;     // Normal cast duration (seconds)
  resonanceCost: number;    // Merge budget weight (1..5)
  manaCost: number;
  staminaCost: number;
  damageMultiplier: number;
  poiseDamage: number;
  synergyTag: 'gap_close' | 'void_mark' | 'detonate' | 'projectile' | 'guard_break';
  prerequisiteIds: string[];
  description: string;
}

export const ULTIMATE_MERGE_RESONANCE_CAP = 10;
export const ULTIMATE_ACCELERATION_FACTOR = 2.5; // 2.5x speed during Ultimate Merge!

export const SKILL_TREE: Record<string, SkillNodeDef> = {
  // === Aura Longsword Branch (1 Weapon -> Multiple Skills) ===
  void_draw_dash: {
    id: 'void_draw_dash',
    name: 'Void Draw Dash',
    thaiName: 'พุ่งชักดาบสุญญากาศ',
    weaponForm: 'aura_longsword',
    tier: 1,
    animationId: 'skill_ls_draw_dash',
    baseDuration: 0.42,
    resonanceCost: 3,
    manaCost: 12,
    staminaCost: 14,
    damageMultiplier: 1.15,
    poiseDamage: 24,
    synergyTag: 'gap_close',
    prerequisiteIds: [],
    description: 'Morphs aura into Longsword for a rapid forward draw-cut that closes distance.',
  },
  arcane_crescent_wave: {
    id: 'arcane_crescent_wave',
    name: 'Arcane Crescent',
    thaiName: 'คมดาบจันทรา',
    weaponForm: 'aura_longsword',
    tier: 2,
    animationId: 'skill_ls_crescent',
    baseDuration: 0.46,
    resonanceCost: 3,
    manaCost: 20,
    staminaCost: 12,
    damageMultiplier: 1.35,
    poiseDamage: 30,
    synergyTag: 'projectile',
    prerequisiteIds: ['void_draw_dash'],
    description: 'Sweeps the morphed Longsword to launch a piercing pale-cyan crescent arc.',
  },
  severing_zenith: {
    id: 'severing_zenith',
    name: 'Severing Zenith',
    thaiName: 'สะบั้นยอดฟ้า',
    weaponForm: 'aura_longsword',
    tier: 3,
    animationId: 'skill_ls_zenith',
    baseDuration: 0.56,
    resonanceCost: 4,
    manaCost: 24,
    staminaCost: 18,
    damageMultiplier: 1.75,
    poiseDamage: 48,
    synergyTag: 'guard_break',
    prerequisiteIds: ['arcane_crescent_wave'],
    description: 'Twin rising-to-falling Longsword arc shattering guards and breaking poise.',
  },

  // === Twin Void Daggers Branch ===
  shadow_step_flurry: {
    id: 'shadow_step_flurry',
    name: 'Shadow Step Flurry',
    thaiName: 'ก้าวเงาแทงซ้อน',
    weaponForm: 'void_daggers',
    tier: 1,
    animationId: 'skill_dg_shadow_step',
    baseDuration: 0.34,
    resonanceCost: 2,
    manaCost: 10,
    staminaCost: 10,
    damageMultiplier: 0.95,
    poiseDamage: 16,
    synergyTag: 'gap_close',
    prerequisiteIds: [],
    description: 'Morphs aura into Twin Daggers for an evasive micro-dash and twin puncture.',
  },
  eclipse_rend: {
    id: 'eclipse_rend',
    name: 'Eclipse Rend',
    thaiName: 'กรีดตราจันทรา',
    weaponForm: 'void_daggers',
    tier: 2,
    animationId: 'skill_dg_eclipse_rend',
    baseDuration: 0.44,
    resonanceCost: 3,
    manaCost: 16,
    staminaCost: 14,
    damageMultiplier: 1.3,
    poiseDamage: 22,
    synergyTag: 'void_mark',
    prerequisiteIds: ['shadow_step_flurry'],
    description: '4 rapid Twin-Dagger cross-cuts implanting a Void Mark on the target.',
  },

  // === Abyssal Greatsword Branch ===
  crushing_sweep: {
    id: 'crushing_sweep',
    name: 'Crushing Sweep',
    thaiName: 'กวาดอเวจี',
    weaponForm: 'abyssal_greatsword',
    tier: 2,
    animationId: 'skill_gs_sweep',
    baseDuration: 0.58,
    resonanceCost: 3,
    manaCost: 18,
    staminaCost: 20,
    damageMultiplier: 1.45,
    poiseDamage: 46,
    synergyTag: 'guard_break',
    prerequisiteIds: [],
    description: 'Morphs aura into Greatsword for a wide hyper-armor sweep clearing threats.',
  },
  fractured_guillotine: {
    id: 'fractured_guillotine',
    name: 'Fractured Guillotine',
    thaiName: 'กิโยตินแตกร้าว',
    weaponForm: 'abyssal_greatsword',
    tier: 3,
    animationId: 'skill_gs_guillotine',
    baseDuration: 0.68,
    resonanceCost: 4,
    manaCost: 26,
    staminaCost: 24,
    damageMultiplier: 1.95,
    poiseDamage: 68,
    synergyTag: 'detonate',
    prerequisiteIds: ['crushing_sweep'],
    description: 'Overhead Greatsword slam that detonates Void Marks for massive poise break.',
  },

  // === Astral Spear Branch ===
  piercing_bolt_thrust: {
    id: 'piercing_bolt_thrust',
    name: 'Piercing Bolt-Thrust',
    thaiName: 'แทงศรดารา',
    weaponForm: 'astral_spear',
    tier: 1,
    animationId: 'skill_sp_bolt_thrust',
    baseDuration: 0.38,
    resonanceCost: 3,
    manaCost: 14,
    staminaCost: 12,
    damageMultiplier: 1.1,
    poiseDamage: 22,
    synergyTag: 'gap_close',
    prerequisiteIds: [],
    description: 'Morphs aura into Astral Spear for a long-reach thrust firing an azure spark.',
  },
  soul_tempest_lance: {
    id: 'soul_tempest_lance',
    name: 'Soul Tempest Lance',
    thaiName: 'หอกพายุวิญญาณ',
    weaponForm: 'astral_spear',
    tier: 3,
    animationId: 'skill_sp_tempest',
    baseDuration: 0.62,
    resonanceCost: 4,
    manaCost: 28,
    staminaCost: 18,
    damageMultiplier: 1.7,
    poiseDamage: 50,
    synergyTag: 'detonate',
    prerequisiteIds: ['piercing_bolt_thrust'],
    description: 'Plants the morphed Spear to trigger 3 converging astral bolts.',
  },
};
