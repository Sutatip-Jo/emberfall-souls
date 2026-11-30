# Skill Tree & Ultimate Merge System (`SKILL_TREE_AND_ULTIMATE.md`)

> **Core Gameplay Differentiator (Pitch & Combat Pillar)** — Replaces static class weapons and generic giant "screen-nuke" ultimates with a **Void-Aura Morphing Arsenal** and **Player-Built Accelerated Ultimate Combos**.

---

## 1. Five Design Rules (LOCKED)

1. **No Fixed Weapon (`Morphing Void-Aura`)**:
   - The protagonist has no permanent physical sword; the living Void-Aura morphs freely into any unlocked **Weapon Form** (`Aura Longsword`, `Twin Void Daggers`, `Abyssal Greatsword`, `Astral Spear`, `Void Catalyst`).
2. **Normal Attacks Adapt to Equipped Weapon Form**:
   - Swapping the equipped Basic Weapon Form changes normal-attack animations, combo rhythm, reach, stamina cost, and poise damage (`Player.equippedWeaponId`).
3. **Skills Morph Weapon Form (`1 Weapon Form : Many Skills`)**:
   - Every Skill is tied strictly to **one specific Weapon Form** (`1 Weapon : N Skills`, never `1 Skill : N Weapons`).
   - Casting any Skill instantaneously morphs the player's Void-Aura into that Skill's Weapon Form for the duration of the Skill's animation, regardless of which Basic Weapon is equipped.
4. **Ultimate Skill = Accelerated Simultaneous / Chained Merge (NO Giant Direct Nuke)**:
   - There is **no giant standalone Ultimate Skill**.
   - Instead, activating **Ultimate (`Void Overdrive`)** accelerates animation playback (`2.2x–3.0x` speed scale) and executes the player's **Merged Tier 1 + Tier 2 + Tier 3 Skills** back-to-back / overlapping as a single fluid burst!
5. **Tier 1 / Tier 2 / Tier 3 = Merge Slot Positions (NOT Power Levels)**:
   - **Tier 1 (Slot 1 — Opener / Positioning)**: Gap-closers, lunges, parries, or setup strikes.
   - **Tier 2 (Slot 2 — Bridge / Amplifier)**: Rapid multi-hits, arcane weaves, stagger builders, or status/mark triggers.
   - **Tier 3 (Slot 3 — Finisher / Payoff)**: Heavy poise-breakers, downward slams, or detonators.
   - Players freely **merge** unlocked Skills into `[Tier 1 + Tier 2 + Tier 3]` within a **Merge Resonance Cap** (e.g., max `10` Resonance Cost across the 3 slots, encouraging tactical synergy over brute cost stacking).

---

## 2. Example Skill Tree & Merge Combinations

### Branch A — *Longsword* (`1 Weapon : Multiple Skills`)
- **Tier 1**: *Void Draw Dash* (Cost 3) — Rapid forward draw-slash closing distance.
- **Tier 2**: *Arcane Crescent* (Cost 3) — Fires a sweeping teal sword-beam mid-combo.
- **Tier 3**: *Severing Zenith* (Cost 4) — Rising-to-falling twin arc breaking enemy poise.

### Branch B — *Twin Void Daggers* (`1 Weapon : Multiple Skills`)
- **Tier 1**: *Shadow Step Flurry* (Cost 2) — Quick i-frame sidestep + double puncture.
- **Tier 2**: *Eclipse Rend* (Cost 3) — 4 rapid cross-slashes stacking Void Mark.

### Branch C — *Abyssal Greatsword* (`1 Weapon : Multiple Skills`)
- **Tier 2**: *Crushing Sweep* (Cost 3) — Wide hyper-armor cleave knocking projectiles away.
- **Tier 3**: *Fractured Guillotine* (Cost 4) — High-poise overhead slam detonating Void Marks.

### Branch D — *Astral Spear & Catalyst* (`1 Weapon : Multiple Skills`)
- **Tier 1**: *Piercing Bolt-Thrust* (Cost 3) — Long-range spear thrust + ember spark.
- **Tier 3**: *Soul Tempest Convergence* (Cost 4) — Impales ground to launch homing astral bolts.

> **Sample Player Merge (`Total Cost = 2 + 3 + 4 = 9 / 10`)**:  
> `Tier 1: Shadow Step Flurry (Daggers)` → `Tier 2: Arcane Crescent (Longsword)` → `Tier 3: Fractured Guillotine (Greatsword)`  
> When **Ultimate** fires, animation speed accelerates **`2.5x`** and the Void-Aura morphs **Daggers → Longsword → Greatsword** in under `0.65s`!
