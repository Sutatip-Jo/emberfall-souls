# Runtime Shader & Lighting Specification (`shader_lighting_spec.md`)

> **Master Lighting Formula (v5 Tuned & Locked)** — Combines **Preset B (Luminous Living Canopy)** with **Preset C (Narrowed Focal Altar/Torch Glow)** and **~40% Darkened Muted Sky Mist** over unlit `v4/v5` art ([theme.md](theme.md), [world1_spec.md](world1_spec.md)).

---

## 1. Three-Layer Runtime Rendering Stack

1. **Layer 1 — Unlit Static Art (`v4/v5`)**:
   - Near-monochrome black ruins (`#0A0A0D`), dark brownish-black simplified tree trunks (`#130F0D`), flat unlit dark-olive leaves (`#1D261F`), plus *Silksong*-style jump platforms & Left-zone collapsed cave shaft.
2. **Layer 2 — Approved Biome Shader (`Preset B: Luminous Canopy` + 40% Darker Sky)**:
   - Selective smooth green lift (`1.0 + greenness * (0.52 + shaft * 0.45)`) making moss, canopy leaves, and platform edges clearly readable and alive.
   - Background sky mist is **darkened ~40% toward charcoal-olive mist** (`sky_dim ≈ 0.58`) so bright highlights never blow out to white and character/spell silhouettes stay sharp.
3. **Layer 3 — Approved Focal Point-Light & Effect Shader (`Preset C` — 30% Narrower Center)**:
   - **Arcane Altars & Shrines**: Spectral jade-teal radial glow **narrowed by 30%** horizontally so light hugs the central altar & doorway cleanly without washing out the side arches.
   - **Torches (คบไฟ) & Braziers**: Localized warm-amber point lights on flanking pillars and cave entrances.
