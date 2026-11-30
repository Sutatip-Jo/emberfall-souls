import { WeaponFormId } from './weapons';

/**
 * Merge Tier (1, 2, 3) represents SLOT POSITIONS in the Ultimate Merge chain,
 * NOT raw power level:
 * - Tier 1 / 2 / 3: A skill's `allowedTiers` defines which slots it can occupy
 *   (e.g., [1, 2, 3], [2, 3], single [2], or [] if non-mergeable / passive).
 */
export type MergeTier = 1 | 2 | 3;

export type SkillCategory = 'buff' | 'damage' | 'passive';

export interface SkillNodeDef {
  id: string;
  name: string;
  thaiName: string;
  category: SkillCategory;
  weaponForm: WeaponFormId | null; // Strict 1 Weapon : Many Skills (null only for global passives)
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
  passive: 10,
  buff: 20,
  damage: 10,
} as const;

export const ULTIMATE_MERGE_RESONANCE_CAP = 10;
export const ULTIMATE_ACCELERATION_FACTOR = 2.5;

/**
 * Starter / Prototype Skill Roster (placeholder subset ahead of the full ~40-skill tree:
 * ~10 passive, ~20 buff [tiers 1,2,3], ~10 damage [tiers 2,3]).
 */
export const SKILL_TREE: Record<string, SkillNodeDef> = {
  // === BUFF SKILLS (Tiers 1, 2, 3 — flexible or single-tier) ===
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
    description: 'Flexible Buff (T1/T2/T3): Morphs aura into Fists to boost attack & dodge speed.',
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
    description: 'Buff (T1/T2): Morphs aura into Shield, granting hyper-armor & damage reduction.',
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
    description: 'Opener Buff (T1 only): Ignites blue armor seams to empower chained skills.',
  },

  // === DAMAGE SKILLS (Primarily Tiers 2, 3) ===
  longsword_severing_crescent: {
    id: 'longsword_severing_crescent',
    name: 'Severing Crescent',
    thaiName: 'คมดาบจันทรา',
    category: 'damage',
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
    description: 'Damage (T2/T3): Morphs aura into Longsword to unleash a piercing arc.',
  },
  scythe_abyssal_reap: {
    id: 'scythe_abyssal_reap',
    name: 'Abyssal Reap',
    thaiName: 'เคียวเกี่ยวอเวจี',
    category: 'damage',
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
    description: 'Damage (T2/T3): Morphs aura into Great Scythe for a sweeping poise-shattering reap.',
  },
  fists_void_breaker: {
    id: 'fists_void_breaker',
    name: 'Void Breaker Palm',
    thaiName: 'ฝ่ามือทลายสุญญากาศ',
    category: 'damage',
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
    description: 'Finisher Damage (T3 only): Explosive close-range Fist strike detonating marks.',
  },

  // === PASSIVE SKILLS (Non-mergeable: allowedTiers = []) ===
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
