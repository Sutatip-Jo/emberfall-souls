export interface LiveTuningConfig {
  moveSpeed: number;
  gravity: number;
  jumpVelocity: number;
  rollSpeed: number;
  rollIFramesEnd: number;
  staminaRegenPerSec: number;
  swordDamageScale: number;
  spellDamageScale: number;
  enemySpeedScale: number;
  gameTimeScale: number;
  showHitboxes: boolean;
}

export const DEFAULT_TUNING: LiveTuningConfig = {
  moveSpeed: 285,
  gravity: 1680,
  jumpVelocity: -620,
  rollSpeed: 540,
  rollIFramesEnd: 0.28,
  staminaRegenPerSec: 34,
  swordDamageScale: 1.0,
  spellDamageScale: 1.0,
  enemySpeedScale: 1.0,
  gameTimeScale: 1.0,
  showHitboxes: false,
};

export const TUNING_CONFIG: LiveTuningConfig = { ...DEFAULT_TUNING };

export function resetTuningConfig(): void {
  Object.assign(TUNING_CONFIG, DEFAULT_TUNING);
}
