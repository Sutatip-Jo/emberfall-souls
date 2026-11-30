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
  - **Short Tattered Shoulder Cloak**: Compact short dark cloth mantle/shroud (`#0E0F12` – `#1D1E22`) covering only part of the upper shoulder/chest armor — **NOT** a long trailing or billowing superhero cape.
  - **Unarmed First**: Base character model is validated **without a weapon** in a dedicated **Monochrome Look-Dev Studio Room** before attaching modular weapons (`weapon_sword`) or placing into World 1.
  - **60° 3/4 Heroic Camera Angle**: For side-scrolling Idle and Walk poses, the torso and head angle **~60° toward the camera** (rather than a flat 90° profile) so both decayed pauldrons, the cracked cuirass, the bronze clasp, and both pale non-human eyes read with dimensional depth.

---

## 2. Pixel Grid & Rendering Standard (LOCKED: ~128–130 Screen px)

- **Art Style**: High-Detail Pixel Art (*Blasphemous / Moonscars* detail density + *Silksong* silhouette clarity).
- **Logical Viewport & Integer Scale**:
  - Logical Art Viewport: **`640 × 360`** (rendered at **`2x` integer scale = `1280 × 720` / `~768p`** with `ctx.imageSmoothingEnabled = false`).
  - **Hero Standing Height**: **`~64–65` art pixels** (`64 art px × 2 = 128 screen px`, matching the approved **`130px`** screen scale on World 1 `v5`!).
  - **Hero Sprite Frame Box**: **`80 × 80` art pixels** (giving margin around the `64px` body for billowing cloak tails & modular sword swings, anchored bottom-center at foot contact).
- **Enemy / Boss Hierarchy (at `2x` scale)**:
  - Hero & Standard Husk: `~64` art px tall (`~128` screen px, `80 × 80` frame)
  - Heavy Sentinel: `~86` art px tall (`~172` screen px, `96 × 96` frame)
  - Boss (`Vaelor`): `~112` art px tall (`~224` screen px, `144 × 144` frame)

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
