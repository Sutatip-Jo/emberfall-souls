import {
  MergeTier,
  SKILL_TREE,
  SkillNodeDef,
  ULTIMATE_ACCELERATION_FACTOR,
  ULTIMATE_MERGE_RESONANCE_CAP,
} from '../data/skillTree';
import { WEAPON_FORMS, WeaponFormId } from '../data/weapons';

export interface UltimateMergeLoadout {
  tier1: string | null;
  tier2: string | null;
  tier3: string | null;
}

export interface UltimateExecutionStep {
  tier: MergeTier;
  skill: SkillNodeDef;
  startTime: number;
  endTime: number;
  acceleratedDuration: number;
  synergyBonusMultiplier: number;
}

export interface UltimateExecutionPlan {
  steps: UltimateExecutionStep[];
  totalDuration: number;
  totalResonanceCost: number;
  synergyLabels: string[];
}

export class SkillMergeSystem {
  public unlockedSkillIds = new Set<string>([
    'fists_surge_stance',
    'shield_aegis_bastion',
    'twin_shadow_imprint',
    'longsword_azure_edge',
    'scythe_abyssal_reap',
    'passive_aura_flow',
  ]);
  public equippedNormalWeapon: WeaponFormId = 'aura_longsword';
  public loadout: UltimateMergeLoadout = {
    tier1: 'fists_surge_stance',
    tier2: 'twin_shadow_imprint',
    tier3: 'scythe_abyssal_reap',
  };

  public equipNormalWeapon(weaponId: WeaponFormId): void {
    this.equippedNormalWeapon = weaponId;
  }

  public getNormalWeaponProfile() {
    return WEAPON_FORMS[this.equippedNormalWeapon];
  }

  public canUnlockSkill(skillId: string): boolean {
    const node = SKILL_TREE[skillId];
    if (!node) return false;
    return node.prerequisiteIds.every((req) => this.unlockedSkillIds.has(req));
  }

  public unlockSkill(skillId: string): boolean {
    if (!this.canUnlockSkill(skillId)) return false;
    this.unlockedSkillIds.add(skillId);
    return true;
  }

  public getLoadoutResonanceCost(candidate: UltimateMergeLoadout = this.loadout): number {
    let total = 0;
    for (const id of [candidate.tier1, candidate.tier2, candidate.tier3]) {
      if (id && SKILL_TREE[id]) total += SKILL_TREE[id].resonanceCost;
    }
    return total;
  }

  public assignToMergeSlot(
    tier: MergeTier,
    skillId: string | null
  ): { ok: boolean; reason?: string } {
    if (skillId === null) {
      this.setSlot(tier, null);
      return { ok: true };
    }

    const skill = SKILL_TREE[skillId];
    if (!skill) return { ok: false, reason: 'Unknown skill' };
    if (!this.unlockedSkillIds.has(skillId)) return { ok: false, reason: 'Skill not unlocked yet' };
    if (skill.category === 'passive' || skill.allowedTiers.length === 0) {
      return {
        ok: false,
        reason: `${skill.name} is a non-mergeable ${skill.category} skill`,
      };
    }
    if (!skill.allowedTiers.includes(tier)) {
      return {
        ok: false,
        reason: `${skill.name} can only be merged into Tier ${skill.allowedTiers.join('/')} (not Tier ${tier})`,
      };
    }

    const nextLoadout: UltimateMergeLoadout = { ...this.loadout };
    if (tier === 1) nextLoadout.tier1 = skillId;
    if (tier === 2) nextLoadout.tier2 = skillId;
    if (tier === 3) nextLoadout.tier3 = skillId;

    const cost = this.getLoadoutResonanceCost(nextLoadout);
    if (cost > ULTIMATE_MERGE_RESONANCE_CAP) {
      return {
        ok: false,
        reason: `Exceeds Merge Resonance Cap (${cost} / ${ULTIMATE_MERGE_RESONANCE_CAP})`,
      };
    }

    this.loadout = nextLoadout;
    return { ok: true };
  }

  private setSlot(tier: MergeTier, skillId: string | null): void {
    if (tier === 1) this.loadout.tier1 = skillId;
    if (tier === 2) this.loadout.tier2 = skillId;
    if (tier === 3) this.loadout.tier3 = skillId;
  }

  public buildUltimatePlan(
    accelerationFactor = ULTIMATE_ACCELERATION_FACTOR
  ): UltimateExecutionPlan {
    const rawIds: Array<[MergeTier, string | null]> = [
      [1, this.loadout.tier1],
      [2, this.loadout.tier2],
      [3, this.loadout.tier3],
    ];

    const activeSkills = rawIds
      .filter(([, id]) => Boolean(id && SKILL_TREE[id]))
      .map(([tier, id]) => ({ tier, skill: SKILL_TREE[id!] }));

    const steps: UltimateExecutionStep[] = [];
    const synergyLabels: string[] = [];
    let cursor = 0;

    let hasVoidMark = false;
    let hasTempoBuff = false;

    for (let i = 0; i < activeSkills.length; i++) {
      const { tier, skill } = activeSkills[i];
      const accelDur = Number((skill.baseDuration / accelerationFactor).toFixed(3));
      const overlapOffset = i > 0 ? accelDur * 0.22 : 0;
      const startTime = Number(Math.max(0, cursor - overlapOffset).toFixed(3));
      const endTime = Number((startTime + accelDur).toFixed(3));

      let synergyMult = 1.0;
      if (skill.synergyTag === 'buff_tempo') hasTempoBuff = true;
      if (skill.synergyTag === 'void_mark') hasVoidMark = true;
      if (skill.synergyTag === 'detonate' && hasVoidMark) {
        synergyMult += 0.25;
        synergyLabels.push('Void Mark Detonation (+25%)');
      }
      if (i > 0 && hasTempoBuff && skill.category === 'damage') {
        synergyMult += 0.1;
      }

      steps.push({
        tier,
        skill,
        startTime,
        endTime,
        acceleratedDuration: accelDur,
        synergyBonusMultiplier: Number(synergyMult.toFixed(2)),
      });

      cursor = endTime;
    }

    if (activeSkills.length === 3) {
      const forms = new Set(activeSkills.map((s) => s.skill.weaponForm).filter(Boolean));
      if (forms.size >= 2) {
        synergyLabels.push(`Multi-Form Morph Chain (${forms.size} Weapons)`);
      }
    }

    return {
      steps,
      totalDuration: Number(cursor.toFixed(3)),
      totalResonanceCost: this.getLoadoutResonanceCost(),
      synergyLabels,
    };
  }
}
