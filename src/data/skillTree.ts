import { WeaponFormId } from './weapons';

/**
 * Merge Tier (1, 2, 3) defines allowed positions in the Ultimate Merge chain:
 * - 3-slot chain: 1 -> 2 -> 3
 * - 4-slot chain: 1 -> 2 -> 2 -> 3
 * - 5-slot chain (max): 1 -> 2 -> 2 -> (2 or 3) -> 3
 */
export type MergeTier = 1 | 2 | 3;

export type SkillCategory = 'buff' | 'weapon_skill' | 'passive';

export type MergePatternId = 'chain_3' | 'chain_4' | 'chain_5';

export const MERGE_PATTERNS: Record<MergePatternId, MergeTier[][]> = {
  chain_3: [[1], [2], [3]],
  chain_4: [[1], [2], [2], [3]],
  chain_5: [[1], [2], [2], [2, 3], [3]],
};

export interface SkillNodeDef {
  id: string;
  name: string;
  thaiName: string;
  category: SkillCategory;
  weaponForm: WeaponFormId | null; // Strict 1 Weapon : ~4 Weapon Skills (null for global passives/buffs)
  allowedTiers: MergeTier[];        // Empty [] for passive / non-tierable skills
  animationId: string | null;
  baseDuration: number;             // Normal animation duration (seconds)
  resonanceCost: number;            // Merge budget weight
  manaCost: number;
  staminaCost: number;
  damageMultiplier: number;
  poiseDamage: number;
  synergyTag: 'buff_tempo' | 'buff_guard' | 'void_mark' | 'detonate' | 'guard_break' | 'passive_core';
  prerequisiteIds: string[];
  description: string;
}

export const FULL_GAME_SKILL_TARGET_COUNTS = {
  buff: 20,
  weapon_skill: 20, // ~4 skills per weapon across 5 weapon types
  passive: 20,
} as const;

export const ULTIMATE_MERGE_RESONANCE_CAP = 18;
export const ULTIMATE_ACCELERATION_FACTOR = 2.6;

/**
 * Starter / Prototype Skill Roster (placeholder subset ahead of the full ~60-skill tree:
 * ~20 buff, ~20 weapon_skill [~4 per weapon], ~20 passive).
 */
export const SKILL_TREE: Record<string, SkillNodeDef> = {
  // === BUFF SKILLS (Target: ~20) ===
  fists_surge_stance: {
    id: 'fists_surge_stance',
    name: 'Void Pulse Rush',
    thaiName: 'เร่งชีพจรหมัดสุญญากาศ',
    category: 'buff',
    weaponForm: 'void_fists',
    allowedTiers: [1, 2, 3],
    animationId: 'skill_fists_pulse_buff',
    baseDuration: 0.34,
    resonanceCost: 2,
    manaCost: 12,
    staminaCost: 8,
    damageMultiplier: 0.4,
    poiseDamage: 12,
    synergyTag: 'buff_tempo',
    prerequisiteIds: [],
    description: 'Flexible Buff (T1/T2/T3): Morphs aura into Fists to accelerate attack cadence.',
  },
  shield_aegis_bastion: {
    id: 'shield_aegis_bastion',
    name: 'Aegis Bastion',
    thaiName: 'ปราการโล่ออร่า',
    category: 'buff',
    weaponForm: 'aegis_shield',
    allowedTiers: [1, 2],
    animationId: 'skill_shield_bastion',
    baseDuration: 0.4,
    resonanceCost: 3,
    manaCost: 16,
    staminaCost: 10,
    damageMultiplier: 0.55,
    poiseDamage: 26,
    synergyTag: 'buff_guard',
    prerequisiteIds: [],
    description: 'Buff (T1/T2): Morphs aura into Shield, granting hyper-armor & damage mitigation.',
  },
  twin_shadow_imprint: {
    id: 'twin_shadow_imprint',
    name: 'Eclipse Edge Infusion',
    thaiName: 'เคลือบคมเงา',
    category: 'buff',
    weaponForm: 'twin_blades',
    allowedTiers: [1, 2, 3],
    animationId: 'skill_twin_infusion',
    baseDuration: 0.36,
    resonanceCost: 3,
    manaCost: 15,
    staminaCost: 10,
    damageMultiplier: 0.7,
    poiseDamage: 16,
    synergyTag: 'void_mark',
    prerequisiteIds: [],
    description: 'Flexible Buff (T1/T2/T3): Twin-blade sweep infusing Void Mark onto strikes.',
  },
  longsword_azure_edge: {
    id: 'longsword_azure_edge',
    name: 'Azure Seam Awakening',
    thaiName: 'ปลุกรอยร้าวฟ้า',
    category: 'buff',
    weaponForm: 'aura_longsword',
    allowedTiers: [1],
    animationId: 'skill_ls_azure_buff',
    baseDuration: 0.42,
    resonanceCost: 3,
    manaCost: 18,
    staminaCost: 12,
    damageMultiplier: 0.75,
    poiseDamage: 20,
    synergyTag: 'buff_tempo',
    prerequisiteIds: [],
    description: 'Opener Buff (T1 only): Ignites blue armor seams to empower chained weapon skills.',
  },

  // === WEAPON SKILLS (Target: ~20 total, ~4 per weapon) ===
  longsword_severing_crescent: {
    id: 'longsword_severing_crescent',
    name: 'Severing Crescent',
    thaiName: 'คมดาบจันทรา',
    category: 'weapon_skill',
    weaponForm: 'aura_longsword',
    allowedTiers: [2, 3],
    animationId: 'skill_ls_crescent',
    baseDuration: 0.48,
    resonanceCost: 3,
    manaCost: 20,
    staminaCost: 14,
    damageMultiplier: 1.55,
    poiseDamage: 34,
    synergyTag: 'guard_break',
    prerequisiteIds: ['longsword_azure_edge'],
    description: 'Weapon Skill (T2/T3): Morphs aura into Longsword to unleash a piercing arc.',
  },
  twin_cross_rend: {
    id: 'twin_cross_rend',
    name: 'Shadow Cross Rend',
    thaiName: 'ตัดไขว้เงาสังหาร',
    category: 'weapon_skill',
    weaponForm: 'twin_blades',
    allowedTiers: [2],
    animationId: 'skill_twin_cross_rend',
    baseDuration: 0.4,
    resonanceCost: 3,
    manaCost: 18,
    staminaCost: 12,
    damageMultiplier: 1.35,
    poiseDamage: 24,
    synergyTag: 'void_mark',
    prerequisiteIds: [],
    description: 'Weapon Skill (T2 bridge): Rapid dual-blade X-slash stacking Void Marks.',
  },
  shield_shock_bash: {
    id: 'shield_shock_bash',
    name: 'Bastion Shock Bash',
    thaiName: 'กระแทกคลื่นโล่',
    category: 'weapon_skill',
    weaponForm: 'aegis_shield',
    allowedTiers: [2, 3],
    animationId: 'skill_shield_bash',
    baseDuration: 0.44,
    resonanceCost: 3,
    manaCost: 18,
    staminaCost: 15,
    damageMultiplier: 1.4,
    poiseDamage: 52,
    synergyTag: 'guard_break',
    prerequisiteIds: [],
    description: 'Weapon Skill (T2/T3): Heavy morphing shield slam crushing enemy poise.',
  },
  scythe_abyssal_reap: {
    id: 'scythe_abyssal_reap',
    name: 'Abyssal Reap',
    thaiName: 'เคียวเกี่ยวอเวจี',
    category: 'weapon_skill',
    weaponForm: 'abyssal_scythe',
    allowedTiers: [2, 3],
    animationId: 'skill_scythe_reap',
    baseDuration: 0.62,
    resonanceCost: 4,
    manaCost: 26,
    staminaCost: 22,
    damageMultiplier: 1.9,
    poiseDamage: 60,
    synergyTag: 'detonate',
    prerequisiteIds: [],
    description: 'Weapon Skill (T2/T3): Morphs aura into Great Scythe for a sweeping poise-shattering reap.',
  },
  fists_void_breaker: {
    id: 'fists_void_breaker',
    name: 'Void Breaker Palm',
    thaiName: 'ฝ่ามือทลายสุญญากาศ',
    category: 'weapon_skill',
    weaponForm: 'void_fists',
    allowedTiers: [3],
    animationId: 'skill_fists_breaker',
    baseDuration: 0.46,
    resonanceCost: 4,
    manaCost: 22,
    staminaCost: 18,
    damageMultiplier: 1.85,
    poiseDamage: 56,
    synergyTag: 'detonate',
    prerequisiteIds: ['fists_surge_stance'],
    description: 'Weapon Skill (T3 finisher): Explosive Fist strike detonating active Void Marks.',
  },

  // === PASSIVE SKILLS (Target: ~20, Non-mergeable: allowedTiers = []) ===
  passive_aura_flow: {
    id: 'passive_aura_flow',
    name: 'Restless Void Aura',
    thaiName: 'กระแสออร่านิรันดร์',
    category: 'passive',
    weaponForm: null,
    allowedTiers: [],
    animationId: null,
    baseDuration: 0,
    resonanceCost: 0,
    manaCost: 0,
    staminaCost: 0,
    damageMultiplier: 0,
    poiseDamage: 0,
    synergyTag: 'passive_core',
    prerequisiteIds: [],
    description: 'Passive: Increases stamina & mana recovery while weapon-morphing.',
  },
  passive_cracked_vessel: {
    id: 'passive_cracked_vessel',
    name: 'Fractured Resonance',
    thaiName: 'ภาชนะแตกร้าว',
    category: 'passive',
    weaponForm: null,
    allowedTiers: [],
    animationId: null,
    baseDuration: 0,
    resonanceCost: 0,
    manaCost: 0,
    staminaCost: 0,
    damageMultiplier: 0,
    poiseDamage: 0,
    synergyTag: 'passive_core',
    prerequisiteIds: [],
    description: 'Passive: Successful Parries generate extra Ultimate Resonance charge.',
  },
};
