# Game Design Document — Emberfall Souls

## 1. High Concept
**Emberfall Souls** is a 2D side-scrolling dark-fantasy action RPG combining deliberate **Soulslike** melee & stamina combat with arcane **Sword & Magic** spellweaving, built from the ground up for **PC** and **AI-assisted/AI-autonomous expansion**.

---

## 2. Core Gameplay Loop ("Soul Life")
1. **Explore & Fight**: Traverse interconnected 2D side-scrolling ruins (Ashen Outskirts → Sunken Catacombs → Warden's Sanctum).
2. **Manage Vitals**:
   - **Health (HP)**: Restored via **Crimson Flasks** (4 charges) or resting at an Ashen Shrine.
   - **Stamina**: Consumed by rolling, swinging, parrying, and casting; regenerates after a `0.65s` delay.
   - **Mana (MP)**: Fuels magic spells; slowly regenerates passively (`4.5/sec`) and refills fully at Shrines.
   - **Poise**: Breaking an enemy's poise (via Heavy Slash, Magic, or Parry) puts them in `staggered` state for `+45%` Riposte bonus damage.
3. **Harvest & Risk Soul Essence**: Defeated enemies grant Souls. On death, all carried Souls drop at the site of death as a glowing **Ember Orb**. Dying a second time before reclaiming permanently destroys the orb.
4. **Kindle & Level Up**: Rest at an Ashen Shrine to reset the world's enemies, refill Flasks, and invest Souls into:
   - **Vitality** (Max HP)
   - **Endurance** (Max Stamina & Regen rate)
   - **Strength** (Sword Damage & Poise pressure)
   - **Intelligence** (Max Mana & Spell Power)

---

## 3. Sword & Magic Combat System
- **Light Sword Combo (3 hits)**: Escalating damage (`1.0x → 1.18x → 1.55x`) with buffered combo chaining and dodge-cancel out of recovery frames.
- **Heavy Cleave**: Long windup, high lunge, `2.25x` damage, massive `65` poise break.
- **Parry / Deflect (`Q`)**: Tight active window (`0.04s – 0.20s`). Deflecting a parryable enemy strike immediately staggers the attacker, restores `+20` Stamina, and opens them to Riposte damage. Also reflects enemy magic projectiles back!
- **Spells**:
  - `Ember Bolt`: Fast single-target fire bolt.
  - `Arcane Crescent`: Piercing sword-beam wave.
  - `Aegis Soul Ward`: 4.5s barrier (`-55%` incoming damage) + shockwave around caster.
  - `Soul Tempest`: 3 homing abyssal bolts with heavy poise damage.

---

## 4. Adaptive Boss & Enemy AI Architecture
Boss **Vaelor, The Ashen Warden** uses `AdaptiveBossAI` (`src/game/BossAI.ts`):
- Tracks real-time player telemetry (`dodgeTowardCount`, `dodgeAwayCount`, `spellCastCount`, `parryAttemptCount`, `avgDistanceToBoss`).
- Adjusts move probability weights dynamically:
  - **Arcane Zoner**: Boosts `gap_close_lunge` & `abyssal_orb_volley`.
  - **Roll-Through**: Boosts `backstep_whirlwind` & `ember_eruption`.
  - **Evasive Back-Roller**: Boosts `gap_close_lunge` to roll-catch.
  - **Parry Specialist**: Mixes `delayed_feint_slam` (long windup bait) and unparryable `ember_eruption`.
- **Phase II (<= 55% HP)**: Transitions to *Abyssal Pyre Unbound* with faster windups, higher damage, and multi-orb volleys.

---

## 5. Full Game Expansion Roadmap
- **Phase 1 (Implemented Foundation)**: Core 60Hz Engine, Sword & 4-Spell Combat, Parry/i-frames, Shrines & Leveling, Corpse Run, 3 Enemy Archetypes, Boss Vaelor with Adaptive AI, PC Electron wrapper.
- **Phase 2 (Content Expansion)**: Additional Biomes (Frostspire Keep, Abyssal Cathedral), Weapons & Talismans (Greatsword, Twin Daggers, Spellblade Staff), NPC Questlines.
- **Phase 3 (AI-Driven Polish)**: Procedural Boss Generator, Sprite-sheet/Shader pipeline, Multi-Boss Gauntlet & New Game+ scaling.
