# Emberfall Souls — Character Model & Animation Spec (`model_spec.md`)

> **Master Governance Document** — Defines character lore/anatomy, Male & Female protagonist variants, Living Aura Weapon, pixel-art grid, and Monochrome Look-Dev rules.

---

## 1. Protagonist Identity ("The Void-Aura Vessel Knight" — Male & Female Variants)

- **Anatomy & Lore**:
  - **Humanoid silhouette, NOT human**: Slender, well-proportioned (`หุ่นบาง สมส่วน`) ancient arcane vessel awakening 1,000 years after the fall.
  - **Skin**: Pure **pitch-black obsidian void skin (`#050508`)** everywhere exposed (neck, forearm gaps, hands, thighs) — zero human skin tones remaining.
  - **Rising Void Aura**: Wispy **vertical black aura strands (`#040406`)** drift continuously upward from the pitch-black skin toward the sky.
- **Head, Helm & Silver-White Hair**:
  - **Cracked Knight Helm**: Weathered iron knight helmet enclosing the face with subtle fractures and battle cracks.
  - **Subtle Glowing Eyes**: **Soft Spectral Ice-Cyan (`#7CE8E4`)** *(harmonizes with blue seam-glow & World 1 runes; alternative: Pale Ash-Silver `#EAE6DC`)* glowing faintly behind the cracked visor slit.
  - **Silver-White Hair (`#E6E8EC` – `#B8BEC8`)**:
    - **Male Variant**: Short spiky/windswept silver-white strands slipping slightly out from under the cracked helm.
    - **Female Variant**: Flowing silver-white hair cascading out from the helm down to **mid-back (`~50%` back length)**.
- **Decayed Armor, Blue Crack Light & Runes**:
  - **Knight Armor**: Chipped, weathered dark iron cuirass, asymmetric pauldrons, vambraces, and greaves (`#1B1D21` – `#5D646E`).
  - **Short Tattered Shoulder Cloak**: Compact short dark shroud (`#0E0F12`) draping only over the upper shoulder/partial chest armor (NOT a long cape).
  - **Faint Blue Seam Glow (`#4DA6C8`)**: Subtle pale-blue arcane energy seeping cleanly along small armor cracks and joints.
  - **Single-Glyph Armor Runes**: **1 crisp carved rune character** on select individual armor plates (cuirass, pauldron, greave/vambrace) — sparse and legible, never noisy.
- **Morphing Void-Aura Weapon**:
  - **Shapeless Living Aura Blade**: No fixed physical hilt/steel shape — forged dynamically from the character's black-and-faint-blue void aura, able to morph freely into a greatsword, defensive armor ward/parry shield, or ranged magic focus.
- **Camera Angle**: **60° 3/4 Heroic View** toward the camera for side-scrolling Idle and Walk poses.

---

## 2. Pixel Grid & Rendering Standard (LOCKED: ~128–130 Screen px)

- **Logical Art Viewport**: **`640 × 360`** rendered at **`2x` integer scale (`1280 × 720` / `~768p`)** with `ctx.imageSmoothingEnabled = false`.
- **Hero Standing Height**: **`~58–64` art pixels** (`~116–128` screen px, inside an **`80 × 80` art px** frame box anchored bottom-center).
- **Enemy / Boss Hierarchy (at `2x` scale)**:
  - Hero & Standard Husk: `~58–64` art px tall (`~116–128` screen px)
  - Heavy Sentinel: `~86` art px tall (`~172` screen px)
  - Boss (`Vaelor`): `~112` art px tall (`~224` screen px)

---

## 3. Hybrid Animation Pipeline

### Layer A — Modular Pixel Cutout Rig
Z-ordered layers: `back_shroud` → `silver_hair_back` → `far_arm` → `legs` → `torso_armor` → `head_helm` → `short_shoulder_cloak` → `near_arm` → `void_aura_strands` → `morphing_aura_weapon`.

### Layer B — Frame-by-Frame Pixel VFX
Living aura-blade slash sweeps, parry armor-morph flash (`#E5C16C`), blue crack pulse, and rising black aura wisps.
