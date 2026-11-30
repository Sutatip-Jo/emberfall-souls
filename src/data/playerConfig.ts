import { PlayerAttributes } from '../engine/types';

export const PHYSICS_HZ = 60;
export const FIXED_DT = 1 / PHYSICS_HZ;

export const PLAYER_CONFIG = {
  width: 34,
  height: 58,
  gravity: 1680,
  maxFallSpeed: 980,
  moveSpeed: 285,
  jumpVelocity: -620,

  // Soulslike Stamina & Combat Frame Data (seconds)
  rollSpeed: 540,
  rollDuration: 0.36,
  rollIFramesStart: 0.03,
  rollIFramesEnd: 0.28,
  rollStaminaCost: 22,

  staminaRegenPerSec: 34,
  staminaRegenDelay: 0.65,
  manaRegenPerSec: 4.5,

  // Sword 3-hit combo + Heavy Attack
  lightAttack1: {
    duration: 0.32,
    activeStart: 0.10,
    activeEnd: 0.21,
    comboWindowStart: 0.19,
    staminaCost: 14,
    damageMult: 1.0,
    poiseDamage: 22,
    rangeX: 62,
    rangeY: 46,
    lungeSpeed: 130,
  },
  lightAttack2: {
    duration: 0.34,
    activeStart: 0.10,
    activeEnd: 0.22,
    comboWindowStart: 0.20,
    staminaCost: 15,
    damageMult: 1.18,
    poiseDamage: 26,
    rangeX: 68,
    rangeY: 48,
    lungeSpeed: 165,
  },
  lightAttack3: {
    duration: 0.46,
    activeStart: 0.14,
    activeEnd: 0.28,
    comboWindowStart: 0.46,
    staminaCost: 20,
    damageMult: 1.55,
    poiseDamage: 40,
    rangeX: 78,
    rangeY: 54,
    lungeSpeed: 230,
  },
  heavyAttack: {
    duration: 0.64,
    activeStart: 0.28,
    activeEnd: 0.44,
    staminaCost: 30,
    damageMult: 2.25,
    poiseDamage: 65,
    rangeX: 88,
    rangeY: 58,
    lungeSpeed: 260,
  },

  // Parry / Deflect
  parry: {
    duration: 0.38,
    activeStart: 0.04,
    activeEnd: 0.20,
    staminaCost: 10,
    riposteMultiplier: 2.0,
  },

  // Crimson Flask
  flask: {
    maxCharges: 4,
    healDuration: 0.48,
    healFraction: 0.52,
  },
} as const;

export function computeDerivedStats(attrs: PlayerAttributes) {
  const maxHp = 100 + (attrs.vitality - 10) * 16;
  const maxStamina = 90 + (attrs.endurance - 10) * 10;
  const staminaRegen = PLAYER_CONFIG.staminaRegenPerSec + (attrs.endurance - 10) * 1.8;
  const maxMana = 60 + (attrs.intelligence - 10) * 12;
  const baseSwordDamage = 24 + (attrs.strength - 10) * 3.5;
  const spellPower = 28 + (attrs.intelligence - 10) * 4.2;

  return {
    maxHp,
    maxStamina,
    staminaRegen,
    maxMana,
    baseSwordDamage,
    spellPower,
  };
}

export function getLevelUpCost(currentLevel: number): number {
  return Math.floor(80 * Math.pow(1.28, currentLevel - 1));
}
