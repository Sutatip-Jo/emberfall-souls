# Emberfall Souls — Character Model & Animation Spec (`model_spec.md`)

> **Master Governance Document** — Defines exact pixel-art resolution, character proportions, Hybrid Skeletal + Frame VFX architecture, and AI asset rules.

---

## 1. Visual Format & Pixel Grid Standard

- **Art Style**: **High-Detail Dark Fantasy Pixel Art** (inspired by *Blasphemous* & *Moonscars* detail density, with *Hollow Knight: Silksong* dark silhouette clarity).
- **Pixel Rendering Rule**:
  - Canvas rendering MUST disable smoothing (`ctx.imageSmoothingEnabled = false`) when drawing sprite assets.
  - **Base Art Grid**: `1` art pixel = `2` logical world units (or integer-snapped `2x` render scale).
  - **Player Sprite Frame Box**: `64 × 64` art pixels (representing `34 × 58` hitbox in world space, anchored bottom-center at foot contact).
  - **Standard Enemy Frame Box**: `64 × 64` art pixels (Heavy Sentinel: `80 × 80`).
  - **Boss Frame Box (`Vaelor`)**: `128 × 128` art pixels (`56 × 92` world hitbox).

---

## 2. Protagonist Design ("The Black-Clad Spellblade")

### Visual Identity
- **Silhouette**: Lean, agile, dark-clad warrior-mage (`#070709` tailored coat/cloak + dark plate greaves), evocative of *NieR:Automata* poetic elegance combined with *Silksong* crisp dark-on-mist readability.
- **Focal Contrast**:
  - Pale silver/ash hood trim, visor slit, or pale hair streak (`#CFC9BE`) so head facing direction is readable at a glance.
  - Asymmetric split cloak / coat tails that trail dynamically behind movement and dodge rolls.
  - **Weapon**: Long slender dark-steel runic blade (`#8E94A0` edge) that glows faintly muted cyan (`#4D8C8A`) during magic infusions or ember-orange (`#C85A2B`) on heavy strikes.

---

## 3. Hybrid Animation Pipeline

To give **100% AI-driven development** both **equipment modularity** and **impactful Soulslike combat feel**, animations use a **Hybrid Architecture**:

### Layer A — Modular Pixel Cutout Rig (Character Body & Gear)
Character sprites are decomposed into clean, pixel-snapped layers rendered in strict Z-order:
1. `back_cloak` (rotates/sways from shoulder pivot based on `vx`, `vy`)
2. `back_arm` / `offhand_catalyst` (arcane focus)
3. `legs` (walk/run cycle sprite strip or 2-bone pixel-snapped gait)
4. `torso_armor` (swappable armor/coat skin)
5. `head_helm` (swappable mask/hood/helm)
6. `front_arm` + `weapon_sword` (swappable sword sprite anchored at hand pivot)
7. `front_cloak_trim`

**Why Hybrid Cutout?**
- Adding a new Sword, Cloak, or Armor set requires **1 static part sprite** instead of redrawing 60+ animation frames.
- Weapon swing arcs still snap to discrete keyframe angles matching `playerConfig.ts` frame data.

### Layer B — Frame-by-Frame Pixel VFX Sprite Sheets
All high-energy combat visuals MUST be crisp **frame-by-frame pixel animations** (additive/layered over the rig):
- Sword Slash Arcs (`light_1`, `light_2`, `light_3`, `heavy_cleave`)
- Parry Deflect Ring & Steel Spark Burst (`parry_flash`)
- Dodge Roll Smoke / Ash Afterimage (`roll_dash`)
- Spells (`ember_bolt`, `arcane_crescent`, `aegis_ward`, `soul_tempest`)
- Hit Sparks & Boss Phase II Abyssal Embers

---

## 4. State-to-Animation Timing Contract

Every animation MUST synchronize its visual keyframes directly with `src/data/playerConfig.ts`:

| `PlayerState` | Total Duration | Key Visual Beats |
| :--- | :--- | :--- |
| `idle` | Loop (`0.8s`) | Subtle breathing, cloak gentle sway |
| `run` | Loop (`0.48s`, 6–8 frames) | Forward lean (`~12°`), trailing coat tails, foot dust puffs |
| `jump` / `fall` | Dynamic | Tucked knees on ascent, cloak flares upward on descent |
| `roll` | `0.36s` | Compressed dash spin/blur; **translucent ash-ghost** during i-frames (`0.03s–0.28s`) |
| `attack_light_1` | `0.32s` | Windup `0–0.10s` → Slash `0.10–0.21s` → Follow-through `0.21–0.32s` |
| `attack_light_2` | `0.34s` | Reverse upward slash matching active frames `0.10–0.22s` |
| `attack_light_3` | `0.46s` | Lunging finisher slash `0.14–0.28s` with crimson-ember trail |
| `attack_heavy` | `0.64s` | High-raise anticipation `0–0.28s` → Heavy cleave `0.28–0.44s` |
| `parry` | `0.38s` | Blade raised diagonally; bright gold glint strictly during `0.04–0.20s` |
| `cast_spell` | `0.32s–0.60s` | Offhand catalyst raised, spectral cyan rune sigil at palm |
| `heal` | `0.48s` | Crimson flask raised, warm amber ember rising around torso |

---

## 5. Enemy & Boss Scale & Telegraph Rules

1. **Scale Hierarchy**:
   - **Hero**: `1.0x` height (`58` units) — lean, dark, agile
   - **Hollow Swordsman / Ash Acolyte**: `1.0x` (`56–58` units) — hunched, tattered, pale-eyed
   - **Obsidian Sentinel**: `1.35x` (`76` units) — broad hulking armor
   - **Boss (`Vaelor, The Ashen Warden`)**: `1.6x–1.7x` (`92` units) — towering silhouette, unmistakable overhead weapon telegraph
2. **Fair Telegraph Rule (Non-Negotiable for Soulslike)**:
   - Every parryable attack MUST display a clear **Gold Glint (`#D9B25F`)** at the weapon hilt/tip during windup.
   - Every unparryable attack MUST display a **Crimson/Ember Flare (`#C85A2B`)** so the player knows to dodge roll instead of parry.

---

## 6. AI Asset Governance Checklist

Whenever AI generates or integrates a new character, enemy, weapon, or sprite sheet:
1. Verify colors match `docs/theme.md` (no neon/saturated colors).
2. Verify hitbox (`getRect()`) remains decoupled from sprite bounding box (bottom-center aligned).
3. Verify `npm test` passes (no visual asset changes may alter deterministic `FixedUpdate` combat timings unless `playerConfig.ts` is intentionally tuned).
