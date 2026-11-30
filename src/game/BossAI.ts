import { PlayerTelemetry } from '../engine/types';

export type BossMoveId =
  | 'sweeping_cleave'
  | 'gap_close_lunge'
  | 'delayed_feint_slam'
  | 'backstep_whirlwind'
  | 'abyssal_orb_volley'
  | 'ember_eruption';

export interface BossMoveSpec {
  id: BossMoveId;
  label: string;
  windup: number;
  active: number;
  recovery: number;
  damage: number;
  poiseDamage: number;
  range: number;
  isParryable: boolean;
  lungeSpeed: number;
  adaptationReason: string;
}

export interface BossTelemetrySnapshot {
  phase: 1 | 2;
  dominantPlayerHabit: string;
  moveWeights: Record<BossMoveId, number>;
  lastChosenMove: BossMoveId;
  lastAdaptationReason: string;
}

export function createInitialTelemetry(): PlayerTelemetry {
  return {
    dodgeCount: 0,
    dodgeTowardCount: 0,
    dodgeAwayCount: 0,
    spellCastCount: 0,
    parryAttemptCount: 0,
    heavyAttackCount: 0,
    lightAttackCount: 0,
    avgDistanceToBoss: 180,
    samples: 0,
  };
}

export class AdaptiveBossAI {
  public phase: 1 | 2 = 1;
  public telemetry: PlayerTelemetry = createInitialTelemetry();
  public lastChosenMove: BossMoveId = 'sweeping_cleave';
  public lastAdaptationReason = 'Balanced opening stance';
  private moveCooldowns = new Map<BossMoveId, number>();

  public reset(): void {
    this.phase = 1;
    this.telemetry = createInitialTelemetry();
    this.lastChosenMove = 'sweeping_cleave';
    this.lastAdaptationReason = 'Balanced opening stance';
    this.moveCooldowns.clear();
  }

  public recordDistanceSample(distance: number): void {
    const n = this.telemetry.samples;
    this.telemetry.avgDistanceToBoss = (this.telemetry.avgDistanceToBoss * n + distance) / (n + 1);
    this.telemetry.samples = n + 1;
  }

  public recordDodge(direction: 'toward' | 'away'): void {
    this.telemetry.dodgeCount += 1;
    if (direction === 'toward') this.telemetry.dodgeTowardCount += 1;
    else this.telemetry.dodgeAwayCount += 1;
  }

  public recordSpellCast(): void {
    this.telemetry.spellCastCount += 1;
  }

  public recordParryAttempt(): void {
    this.telemetry.parryAttemptCount += 1;
  }

  public recordPlayerAttack(kind: 'light' | 'heavy'): void {
    if (kind === 'heavy') this.telemetry.heavyAttackCount += 1;
    else this.telemetry.lightAttackCount += 1;
  }

  public updateCooldowns(dt: number): void {
    for (const [id, cd] of this.moveCooldowns.entries()) {
      if (cd > 0) this.moveCooldowns.set(id, Math.max(0, cd - dt));
    }
  }

  public evaluatePhase(hpFraction: number): boolean {
    if (this.phase === 1 && hpFraction <= 0.55) {
      this.phase = 2;
      return true; // Newly transitioned to Phase 2
    }
    return false;
  }

  public getMoveWeights(distanceToPlayer: number): {
    weights: Record<BossMoveId, number>;
    dominantHabit: string;
    reasons: Record<BossMoveId, string>;
  } {
    const t = this.telemetry;
    const weights: Record<BossMoveId, number> = {
      sweeping_cleave: distanceToPlayer < 135 ? 3.2 : 0.7,
      gap_close_lunge: distanceToPlayer >= 135 ? 3.4 : 0.8,
      delayed_feint_slam: distanceToPlayer < 150 ? 1.4 : 0.4,
      backstep_whirlwind: distanceToPlayer < 115 ? 1.3 : 0.3,
      abyssal_orb_volley: distanceToPlayer >= 180 ? 2.4 : 0.6,
      ember_eruption: this.phase === 2 ? 2.2 : 0.8,
    };

    const reasons: Record<BossMoveId, string> = {
      sweeping_cleave: 'Standard close-quarters punish',
      gap_close_lunge: 'Closing distance on distant foe',
      delayed_feint_slam: 'Breaking defensive rhythm',
      backstep_whirlwind: 'Clearing close aggression',
      abyssal_orb_volley: 'Pressuring ranged space',
      ember_eruption: 'Unleashing area pyre blast',
    };

    let dominantHabit = 'Balanced Duelist';

    // Adaptive Rule 1: Player frequently casts spells or stays far away -> Punish ranged casting
    if (t.spellCastCount >= 3 || t.avgDistanceToBoss > 255) {
      dominantHabit = 'Arcane Zoner (Ranged / Magic Heavy)';
      weights.gap_close_lunge += 3.0;
      weights.abyssal_orb_volley += 2.6;
      reasons.gap_close_lunge = 'Adapted: Punishing spell-casting distance';
      reasons.abyssal_orb_volley = 'Adapted: Counter-barrage against magic spam';
    }

    // Adaptive Rule 2: Player rolls toward/through boss -> Use Backstep Whirlwind & Ember Eruption
    if (t.dodgeTowardCount >= 3 && t.dodgeTowardCount > t.dodgeAwayCount) {
      dominantHabit = 'Aggressive Roll-Through';
      weights.backstep_whirlwind += 3.2;
      weights.ember_eruption += 2.2;
      reasons.backstep_whirlwind = 'Adapted: Catching behind-the-back dodge rolls';
      reasons.ember_eruption = 'Adapted: AoE denial for close roll-ins';
    }

    // Adaptive Rule 3: Player rolls away -> Use Gap-Close Lunge & Sweeping Cleave
    if (t.dodgeAwayCount >= 3 && t.dodgeAwayCount >= t.dodgeTowardCount) {
      dominantHabit = 'Evasive Back-Roller';
      weights.gap_close_lunge += 2.8;
      weights.sweeping_cleave += 1.5;
      reasons.gap_close_lunge = 'Adapted: Roll-catching retreating dodges';
    }

    // Adaptive Rule 4: Player fishes for parries -> Mix delayed feint slam & unparryable eruption
    if (t.parryAttemptCount >= 2) {
      dominantHabit = 'Parry Specialist';
      weights.delayed_feint_slam += 3.4;
      weights.ember_eruption += 2.6;
      reasons.delayed_feint_slam = 'Adapted: Delayed strike to bait early parry';
      reasons.ember_eruption = 'Adapted: Unparryable pyre shockwave';
    }

    // Phase 2 aggression boost
    if (this.phase === 2) {
      weights.ember_eruption += 1.4;
      weights.abyssal_orb_volley += 1.0;
    }

    // Respect cooldowns
    (Object.keys(weights) as BossMoveId[]).forEach((id) => {
      if ((this.moveCooldowns.get(id) ?? 0) > 0) {
        weights[id] *= 0.15;
      }
    });

    return { weights, dominantHabit, reasons };
  }

  public selectNextMove(distanceToPlayer: number, randomValue = Math.random()): BossMoveSpec {
    const { weights, reasons } = this.getMoveWeights(distanceToPlayer);
    const entries = Object.entries(weights) as Array<[BossMoveId, number]>;
    const total = entries.reduce((sum, [, w]) => sum + Math.max(0.05, w), 0);

    let pick = randomValue * total;
    let chosen: BossMoveId = 'sweeping_cleave';
    for (const [id, w] of entries) {
      pick -= Math.max(0.05, w);
      if (pick <= 0) {
        chosen = id;
        break;
      }
    }

    this.lastChosenMove = chosen;
    this.lastAdaptationReason = reasons[chosen];
    this.moveCooldowns.set(chosen, chosen === 'ember_eruption' ? 4.0 : 2.2);

    return this.buildMoveSpec(chosen, reasons[chosen]);
  }

  public buildMoveSpec(id: BossMoveId, adaptationReason: string): BossMoveSpec {
    const speedScale = this.phase === 2 ? 0.84 : 1.0;
    const dmgScale = this.phase === 2 ? 1.2 : 1.0;

    switch (id) {
      case 'sweeping_cleave':
        return {
          id,
          label: 'Ashen Cleave',
          windup: 0.44 * speedScale,
          active: 0.18,
          recovery: 0.46 * speedScale,
          damage: Math.round(28 * dmgScale),
          poiseDamage: 25,
          range: 112,
          isParryable: true,
          lungeSpeed: 170,
          adaptationReason,
        };
      case 'gap_close_lunge':
        return {
          id,
          label: 'Cinder Piercer',
          windup: 0.50 * speedScale,
          active: 0.22,
          recovery: 0.50 * speedScale,
          damage: Math.round(32 * dmgScale),
          poiseDamage: 30,
          range: 120,
          isParryable: true,
          lungeSpeed: 540,
          adaptationReason,
        };
      case 'delayed_feint_slam':
        return {
          id,
          label: 'Hesitation Guillotine',
          windup: 0.82 * speedScale, // Deliberately delayed to punish early parries
          active: 0.20,
          recovery: 0.58 * speedScale,
          damage: Math.round(38 * dmgScale),
          poiseDamage: 45,
          range: 118,
          isParryable: true,
          lungeSpeed: 210,
          adaptationReason,
        };
      case 'backstep_whirlwind':
        return {
          id,
          label: 'Tempest Reversal',
          windup: 0.38 * speedScale,
          active: 0.24,
          recovery: 0.48 * speedScale,
          damage: Math.round(26 * dmgScale),
          poiseDamage: 28,
          range: 132,
          isParryable: true,
          lungeSpeed: -160,
          adaptationReason,
        };
      case 'abyssal_orb_volley':
        return {
          id,
          label: 'Abyssal Volley',
          windup: 0.56 * speedScale,
          active: 0.16,
          recovery: 0.52 * speedScale,
          damage: Math.round(22 * dmgScale),
          poiseDamage: 18,
          range: 520,
          isParryable: false,
          lungeSpeed: -60,
          adaptationReason,
        };
      case 'ember_eruption':
        return {
          id,
          label: 'Fractured Pyre Eruption',
          windup: 0.68 * speedScale,
          active: 0.26,
          recovery: 0.64 * speedScale,
          damage: Math.round(42 * dmgScale),
          poiseDamage: 55,
          range: 165,
          isParryable: false,
          lungeSpeed: 0,
          adaptationReason,
        };
    }
  }

  public getSnapshot(distanceToPlayer: number): BossTelemetrySnapshot {
    const { weights, dominantHabit } = this.getMoveWeights(distanceToPlayer);
    return {
      phase: this.phase,
      dominantPlayerHabit: dominantHabit,
      moveWeights: weights,
      lastChosenMove: this.lastChosenMove,
      lastAdaptationReason: this.lastAdaptationReason,
    };
  }
}
