# Emberfall Souls — Character Model & Animation Spec (`model_spec.md`)

> **Master Governance Document** — Defines character lore/anatomy, pixel-art grid, Hybrid Cutout Rig + VFX architecture, and Look-Dev Room rules.

---

## 1. Protagonist Identity ("The Fallen Vessel Knight")

- **Anatomy & Lore**:
  - **Humanoid silhouette, NOT human**: An ancient void-forged / ash-born vessel shaped like a slender warrior.
  - **Skin / Exposed Body**: **Pitch-black skin (`#050507`)** across face, neck, and exposed joints — zero human flesh tones.
  - **Focal Contrast**: Minimal pale ash-silver eye slit or weathered visor/hair detail (`#CFC9BE`) so facing direction reads clearly in dark rooms.
- **Attire (Base Unarmed Look-Dev)**:
  - **Knight-Style Decaying Armor**: Chipped, corroded dark iron cuirass, cracked shoulder pauldrons, weathered greaves & gauntlets (`#1B1D21` base, `#3A3F47` worn edges, `#5D646E` nicks/scratches).
  - **Tattered Cloak**: Asymmetric torn dark cloth mantle & trailing cloak (`#0E0F12` – `#1D1E22`) draped over the decaying armor.
  - **Unarmed First**: Base character model is validated **without a weapon** in a dedicated **Monochrome Look-Dev Studio Room** before attaching modular weapons (`weapon_sword`) or placing into World 1.
  - **60° 3/4 Heroic Camera Angle**: For side-scrolling Idle and Walk poses, the torso and head angle **~60° toward the camera** (rather than a flat 90° profile) so both decayed pauldrons, the cracked cuirass, the bronze clasp, and both pale non-human eyes read with dimensional depth.

---

## 2. Pixel Grid & Rendering Standard

- **Art Style**: High-Detail Dark Fantasy Pixel Art (*Blasphemous / Moonscars* detail density + *Silksong* silhouette clarity).
- **Pixel Rendering Rule**: `ctx.imageSmoothingEnabled = false` (crisp nearest-neighbor pixel edges).
- **Base Frame Box**: `64 × 64` art pixels (anchored bottom-center at foot contact, representing `34 × 58` world units).
- **Enemy / Boss Hierarchy**:
  - Hero & Standard Husk: `64 × 64` px (`1.0x`)
  - Heavy Sentinel: `80 × 80` px (`1.35x`)
  - Boss (`Vaelor`): `128 × 128` px (`1.65x`)

---

## 3. Hybrid Animation Pipeline

### Layer A — Modular Pixel Cutout Rig (Body & Armor)
Decomposed into pixel-snapped layers in strict Z-order:
1. `back_cloak` (dynamic sway from shoulder pivot)
2. `back_arm` / `offhand_catalyst`
3. `legs` (armored greaves + dark void joints)
4. `torso_armor` (cracked knight cuirass + waist cloth)
5. `head` (pitch-black non-human face/helm + pale eye focal accent)
6. `front_pauldron` + `front_arm`
7. `weapon_sword` *(optional modular slot — detached during base character look-dev)*

### Layer B — Frame-by-Frame Pixel VFX
Slash arcs, parry gold sparks (`#E5C16C`), dodge ash-ghost, and spells layered additively over the rig.

---

## 4. Character Look-Dev Room Workflow (Pre-World Integration)
Before placing any character into World 1 (`v5`), validate in the **Monochrome Studio Room**:
1. Check silhouette & proportions on neutral B&W backdrop (`#1A1B1E` / `#D6D6D2`).
2. Test rim-light & shader color response (White Rim vs World 1 Emerald Canopy Rim vs Arcane Jade Light).
3. Only after silhouette & lighting pass do we attach weapons and drop into World 1.
