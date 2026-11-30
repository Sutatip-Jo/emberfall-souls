import { describe, expect, it } from 'vitest';
import {
  SKILL_TREE,
  ULTIMATE_ACCELERATION_FACTOR,
  ULTIMATE_MERGE_RESONANCE_CAP,
} from '../src/data/skillTree';
import { WEAPON_FORM_ORDER } from '../src/data/weapons';
import { SkillMergeSystem } from '../src/game/SkillMergeSystem';

describe('5-Weapon Morphing, Buff/Damage/Passive Categories & Tier Merge Rules', () => {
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

  it('rejects passives and enforces single-tier or multi-tier allowedTiers on merge slots', () => {
    const sys = new SkillMergeSystem();

    // Passive skills cannot be placed in any merge tier
    expect(sys.assignToMergeSlot(1, 'passive_aura_flow').ok).toBe(false);

    // Damage skill (allowedTiers: [2, 3]) cannot be slotted into Tier 1
    expect(sys.assignToMergeSlot(1, 'scythe_abyssal_reap').ok).toBe(false);
    expect(sys.assignToMergeSlot(2, 'scythe_abyssal_reap').ok).toBe(true);

    // Flexible buff (allowedTiers: [1, 2, 3]) can slot into Tier 1, 2, or 3
    expect(sys.assignToMergeSlot(1, 'fists_surge_stance').ok).toBe(true);
    expect(sys.assignToMergeSlot(3, 'fists_surge_stance').ok).toBe(true);
    expect(sys.getLoadoutResonanceCost()).toBeLessThanOrEqual(ULTIMATE_MERGE_RESONANCE_CAP);
  });

  it('executes Ultimate by accelerating merged skills across multiple weapon forms', () => {
    const sys = new SkillMergeSystem();
    sys.assignToMergeSlot(1, 'fists_surge_stance');    // Buff (Void Fists)
    sys.assignToMergeSlot(2, 'twin_shadow_imprint');   // Buff (Twin Blades -> Void Mark)
    sys.assignToMergeSlot(3, 'scythe_abyssal_reap');   // Damage (Great Scythe -> Detonate)

    const plan = sys.buildUltimatePlan();
    const rawTotal =
      SKILL_TREE.fists_surge_stance.baseDuration +
      SKILL_TREE.twin_shadow_imprint.baseDuration +
      SKILL_TREE.scythe_abyssal_reap.baseDuration;

    expect(plan.steps).toHaveLength(3);
    expect(plan.totalDuration).toBeLessThan(rawTotal / ULTIMATE_ACCELERATION_FACTOR + 0.05);
    expect(plan.steps.map((s) => s.skill.weaponForm)).toEqual([
      'void_fists',
      'twin_blades',
      'abyssal_scythe',
    ]);
    expect(plan.synergyLabels).toContain('Void Mark Detonation (+25%)');
    expect(plan.synergyLabels).toContain('Multi-Form Morph Chain (3 Weapons)');
  });
});
