import { describe, expect, it } from 'vitest';
import {
  MERGE_PATTERNS,
  SKILL_TREE,
  ULTIMATE_ACCELERATION_FACTOR,
  ULTIMATE_MERGE_RESONANCE_CAP,
} from '../src/data/skillTree';
import { WEAPON_FORM_ORDER } from '../src/data/weapons';
import { SkillMergeSystem } from '../src/game/SkillMergeSystem';

describe('5-Weapon Morphing, Buff/WeaponSkill/Passive & 3/4/5-Slot Ultimate Merge', () => {
  it('supports all 5 canonical weapon forms and adapts normal attack profile', () => {
    expect(WEAPON_FORM_ORDER).toEqual([
      'void_fists',
      'aura_longsword',
      'abyssal_scythe',
      'aegis_shield',
      'twin_blades',
    ]);

    const sys = new SkillMergeSystem();
    sys.equipNormalWeapon('void_fists');
    expect(sys.getNormalWeaponProfile().comboHits).toBe(4);

    sys.equipNormalWeapon('abyssal_scythe');
    expect(sys.getNormalWeaponProfile().reachX).toBeGreaterThan(90);

    sys.equipNormalWeapon('aegis_shield');
    expect(sys.getNormalWeaponProfile().poisePerHit).toBeGreaterThan(35);
  });

  it('enforces 3/4/5-slot merge patterns (1,2,3 | 1,2,2,3 | 1,2,2,2/3,3) and rejects passives', () => {
    expect(MERGE_PATTERNS.chain_3).toEqual([[1], [2], [3]]);
    expect(MERGE_PATTERNS.chain_4).toEqual([[1], [2], [2], [3]]);
    expect(MERGE_PATTERNS.chain_5).toEqual([[1], [2], [2], [2, 3], [3]]);

    const sys = new SkillMergeSystem();
    sys.setMergePattern('chain_5');

    // Passive skills cannot be placed in any slot
    expect(sys.assignToSlot(0, 'passive_aura_flow').ok).toBe(false);

    // Slot 0 only accepts Tier 1 -> Tier 2/3 weapon_skill rejected
    expect(sys.assignToSlot(0, 'scythe_abyssal_reap').ok).toBe(false);
    expect(sys.assignToSlot(0, 'longsword_azure_edge').ok).toBe(true);

    // Slot 3 (index 3) in chain_5 accepts BOTH Tier 2 OR Tier 3!
    sys.unlockSkill('fists_void_breaker');
    expect(sys.assignToSlot(3, 'twin_cross_rend').ok).toBe(true);   // Tier 2 fits [2, 3]
    expect(sys.assignToSlot(3, 'fists_void_breaker').ok).toBe(true); // Tier 3 fits [2, 3]

    // Slot 4 (index 4) only accepts Tier 3 -> Tier 2-only rejected
    expect(sys.assignToSlot(4, 'twin_cross_rend').ok).toBe(false);
    expect(sys.assignToSlot(4, 'scythe_abyssal_reap').ok).toBe(true);
    expect(sys.getLoadoutResonanceCost()).toBeLessThanOrEqual(ULTIMATE_MERGE_RESONANCE_CAP);
  });

  it('accelerates up to 5 merged skills across multiple weapon forms in Ultimate execution', () => {
    const sys = new SkillMergeSystem();
    sys.setMergePattern('chain_5');
    sys.assignToSlot(0, 'longsword_azure_edge'); // Buff (Longsword)
    sys.assignToSlot(1, 'twin_shadow_imprint');  // Buff (Twin Blades)
    sys.assignToSlot(2, 'twin_cross_rend');      // Weapon Skill (Twin Blades)
    sys.assignToSlot(3, 'shield_shock_bash');    // Weapon Skill (Shield, T2/3)
    sys.assignToSlot(4, 'scythe_abyssal_reap');  // Weapon Skill (Great Scythe, T3)

    const plan = sys.buildUltimatePlan();
    const rawTotal =
      SKILL_TREE.longsword_azure_edge.baseDuration +
      SKILL_TREE.twin_shadow_imprint.baseDuration +
      SKILL_TREE.twin_cross_rend.baseDuration +
      SKILL_TREE.shield_shock_bash.baseDuration +
      SKILL_TREE.scythe_abyssal_reap.baseDuration;

    expect(plan.steps).toHaveLength(5);
    expect(plan.totalDuration).toBeLessThan(rawTotal / ULTIMATE_ACCELERATION_FACTOR + 0.05);
    expect(plan.synergyLabels).toContain('Void Mark Detonation (+25%)');
    expect(plan.synergyLabels).toContain('Multi-Form Morph Chain (4 Weapons)');
  });
});
