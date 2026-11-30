import { describe, expect, it } from 'vitest';
import { AdaptiveBossAI } from '../src/game/BossAI';

describe('AdaptiveBossAI Habit Learning & Phase Progression', () => {
  it('adapts move weights when player spams magic from long range', () => {
    const ai = new AdaptiveBossAI();
    const baseline = ai.getMoveWeights(280);

    ai.recordSpellCast();
    ai.recordSpellCast();
    ai.recordSpellCast();
    ai.recordDistanceSample(310);

    const adapted = ai.getMoveWeights(280);

    expect(adapted.dominantHabit).toContain('Arcane Zoner');
    expect(adapted.weights.gap_close_lunge).toBeGreaterThan(baseline.weights.gap_close_lunge);
    expect(adapted.weights.abyssal_orb_volley).toBeGreaterThan(baseline.weights.abyssal_orb_volley);
  });

  it('adapts with delayed feint slam and unparryable eruption against parry-heavy players', () => {
    const ai = new AdaptiveBossAI();
    const baseline = ai.getMoveWeights(110);

    ai.recordParryAttempt();
    ai.recordParryAttempt();

    const adapted = ai.getMoveWeights(110);

    expect(adapted.dominantHabit).toBe('Parry Specialist');
    expect(adapted.weights.delayed_feint_slam).toBeGreaterThan(baseline.weights.delayed_feint_slam);
    expect(adapted.weights.ember_eruption).toBeGreaterThan(baseline.weights.ember_eruption);
  });

  it('transitions to Phase 2 once when boss HP drops to or below 55%', () => {
    const ai = new AdaptiveBossAI();
    expect(ai.phase).toBe(1);
    expect(ai.evaluatePhase(0.75)).toBe(false);
    expect(ai.evaluatePhase(0.55)).toBe(true);
    expect(ai.phase).toBe(2);
    // Subsequent checks should not re-trigger transition
    expect(ai.evaluatePhase(0.30)).toBe(false);
  });
});
