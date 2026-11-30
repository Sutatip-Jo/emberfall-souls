import {
  MERGE_PATTERNS,
  MergePatternId,
  MergeTier,
  SKILL_TREE,
  SkillNodeDef,
  ULTIMATE_ACCELERATION_FACTOR,
  ULTIMATE_MERGE_RESONANCE_CAP,
} from '../data/skillTree';
import { WEAPON_FORMS, WeaponFormId } from '../data/weapons';

export interface UltimateExecutionStep {
  slotIndex: number;
  acceptedTiers: MergeTier[];
  skill: SkillNodeDef;
  startTime: number;
  endTime: number;
  acceleratedDuration: number;
  synergyBonusMultiplier: number;
}

export interface UltimateExecutionPlan {
  pattern: MergePatternId;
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
    'twin_cross_rend',
    'shield_shock_bash',
    'scythe_abyssal_reap',
    'passive_aura_flow',
  ]);
  public equippedNormalWeapon: WeaponFormId = 'aura_longsword';
  public pattern: MergePatternId = 'chain_5';
  public slots: Array<string | null> = [
    'longsword_azure_edge',
    'twin_shadow_imprint',
    'twin_cross_rend',
    'shield_shock_bash',
    'scythe_abyssal_reap',
  ];

  public setMergePattern(pattern: MergePatternId): void {
    this.pattern = pattern;
    const len = MERGE_PATTERNS[pattern].length;
    const next: Array<string | null> = [];
    for (let i = 0; i < len; i++) {
      const existing = this.slots[i] ?? null;
      const accepted = MERGE_PATTERNS[pattern][i];
      if (existing && SKILL_TREE[existing]?.allowedTiers.some((t) => accepted.includes(t))) {
        next.push(existing);
      } else {
        next.push(null);
      }
    }
    this.slots = next;
  }

  public getAcceptedTiersForSlot(slotIndex: number): MergeTier[] {
    return MERGE_PATTERNS[this.pattern][slotIndex] ?? [];
  }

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

  public getLoadoutResonanceCost(candidate: Array<string | null> = this.slots): number {
    let total = 0;
    for (const id of candidate) {
      if (id && SKILL_TREE[id]) total += SKILL_TREE[id].resonanceCost;
    }
    return total;
  }

  public assignToSlot(
    slotIndex: number,
    skillId: string | null
  ): { ok: boolean; reason?: string } {
    const acceptedTiers = MERGE_PATTERNS[this.pattern][slotIndex];
    if (!acceptedTiers) {
      return { ok: false, reason: `Invalid slot index ${slotIndex} for pattern ${this.pattern}` };
    }

    if (skillId === null) {
      this.slots[slotIndex] = null;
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

    const compatible = skill.allowedTiers.some((t) => acceptedTiers.includes(t));
    if (!compatible) {
      return {
        ok: false,
        reason: `${skill.name} (Tier ${skill.allowedTiers.join('/')}) does not fit Slot ${slotIndex + 1} (accepts Tier ${acceptedTiers.join('/')})`,
      };
    }

    const nextSlots = [...this.slots];
    nextSlots[slotIndex] = skillId;
    const cost = this.getLoadoutResonanceCost(nextSlots);
    if (cost > ULTIMATE_MERGE_RESONANCE_CAP) {
      return {
        ok: false,
        reason: `Exceeds Merge Resonance Cap (${cost} / ${ULTIMATE_MERGE_RESONANCE_CAP})`,
      };
    }

    this.slots = nextSlots;
    return { ok: true };
  }

  public buildUltimatePlan(
    accelerationFactor = ULTIMATE_ACCELERATION_FACTOR
  ): UltimateExecutionPlan {
    const template = MERGE_PATTERNS[this.pattern];
    const activeEntries = this.slots
      .map((id, idx) => ({
        slotIndex: idx,
        acceptedTiers: template[idx] ?? [],
        skill: id ? SKILL_TREE[id] : undefined,
      }))
      .filter((entry): entry is { slotIndex: number; acceptedTiers: MergeTier[]; skill: SkillNodeDef } =>
        Boolean(entry.skill)
      );

    const steps: UltimateExecutionStep[] = [];
    const synergyLabels: string[] = [];
    let cursor = 0;

    let hasVoidMark = false;
    let hasTempoBuff = false;

    for (let i = 0; i < activeEntries.length; i++) {
      const { slotIndex, acceptedTiers, skill } = activeEntries[i];
      const accelDur = Number((skill.baseDuration / accelerationFactor).toFixed(3));
      const overlapOffset = i > 0 ? accelDur * 0.24 : 0;
      const startTime = Number(Math.max(0, cursor - overlapOffset).toFixed(3));
      const endTime = Number((startTime + accelDur).toFixed(3));

      let synergyMult = 1.0;
      if (skill.synergyTag === 'buff_tempo') hasTempoBuff = true;
      if (skill.synergyTag === 'void_mark') hasVoidMark = true;
      if (skill.synergyTag === 'detonate' && hasVoidMark) {
        synergyMult += 0.25;
        synergyLabels.push('Void Mark Detonation (+25%)');
      }
      if (i > 0 && hasTempoBuff && skill.category === 'weapon_skill') {
        synergyMult += 0.1;
      }

      steps.push({
        slotIndex,
        acceptedTiers,
        skill,
        startTime,
        endTime,
        acceleratedDuration: accelDur,
        synergyBonusMultiplier: Number(synergyMult.toFixed(2)),
      });

      cursor = endTime;
    }

    if (activeEntries.length >= 3) {
      const forms = new Set(activeEntries.map((s) => s.skill.weaponForm).filter(Boolean));
      if (forms.size >= 2) {
        synergyLabels.push(`Multi-Form Morph Chain (${forms.size} Weapons)`);
      }
    }

    return {
      pattern: this.pattern,
      steps,
      totalDuration: Number(cursor.toFixed(3)),
      totalResonanceCost: this.getLoadoutResonanceCost(),
      synergyLabels,
    };
  }
}
