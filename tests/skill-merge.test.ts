import { describe, expect, it } from 'vitest';
import { SKILL_TREE, ULTIMATE_ACCELERATION_FACTOR, ULTIMATE_MERGE_RESONANCE_CAP } from '../src/data/skillTree';
import { SkillMergeSystem } from '../src/game/SkillMergeSystem';

describe('Skill Tree, Morphing Weapons & Tier 1/2/3 Ultimate Merge', () => {
  it('adapts normal attack profile freely when switching equipped weapon form', () => {
    const sys = new SkillMergeSystem();
    expect(sys.getNormalWeaponProfile().id).toBe('aura_longsword');

    sys.equipNormalWeapon('void_daggers');
    expect(sys.getNormalWeaponProfile().comboHits).toBe(5);
    expect(sys.getNormalWeaponProfile().speedScale).toBeGreaterThan(1.3);

    sys.equipNormalWeapon('abyssal_greatsword');
    expect(sys.getNormalWeaponProfile().reachX).toBeGreaterThan(90);
  });

  it('enforces Tier slot position (1/2/3) rather than power level and respects Resonance Cap', () => {
    const sys = new SkillMergeSystem();
    sys.unlockSkill('arcane_crescent_wave');
    sys.unlockSkill('severing_zenith');

    // Tier 2 skill cannot be placed into Tier 1 slot
    const wrongTier = sys.assignToMergeSlot(1, 'arcane_crescent_wave');
    expect(wrongTier.ok).toBe(false);

    // Valid Tier 1 (2) + Tier 2 (3) + Tier 3 (4) = 9 <= 10
    sys.unlockSkill('eclipse_rend');
    sys.unlockSkill('fractured_guillotine');

    expect(sys.assignToMergeSlot(1, 'shadow_step_flurry').ok).toBe(true);
    expect(sys.assignToMergeSlot(2, 'eclipse_rend').ok).toBe(true);
    expect(sys.assignToMergeSlot(3, 'fractured_guillotine').ok).toBe(true);
    expect(sys.getLoadoutResonanceCost()).toBeLessThanOrEqual(ULTIMATE_MERGE_RESONANCE_CAP);
  });

  it('executes Ultimate by accelerating merged Tier 1/2/3 skill animations instead of a standalone nuke', () => {
    const sys = new SkillMergeSystem();
    sys.unlockSkill('eclipse_rend');
    sys.unlockSkill('fractured_guillotine');

    sys.assignToMergeSlot(1, 'shadow_step_flurry');   // Twin Daggers (0.34s)
    sys.assignToMergeSlot(2, 'eclipse_rend');         // Twin Daggers (0.44s) -> Void Mark
    sys.assignToMergeSlot(3, 'fractured_guillotine'); // Greatsword (0.68s) -> Detonate

    const plan = sys.buildUltimatePlan();
    const rawTotal =
      SKILL_TREE.shadow_step_flurry.baseDuration +
      SKILL_TREE.eclipse_rend.baseDuration +
      SKILL_TREE.fractured_guillotine.baseDuration;

    expect(plan.steps).toHaveLength(3);
    expect(plan.totalDuration).toBeLessThan(rawTotal / ULTIMATE_ACCELERATION_FACTOR + 0.05);
    expect(plan.steps[0].skill.weaponForm).toBe('void_daggers');
    expect(plan.steps[2].skill.weaponForm).toBe('abyssal_greatsword');
    expect(plan.steps[2].synergyBonusMultiplier).toBeGreaterThan(1.2);
    expect(plan.synergyLabels).toContain('Void Mark Detonation (+25%)');
  });
});
