# Runtime Shader & Lighting Specification (`shader_lighting_spec.md`)

> **Master Lighting Formula (LOCKED)** — Combines **Preset B (Luminous Living Canopy)** as the World 1 Biome Shader with **Preset C (Focal Altar/Torch Glow)** as the Point-Light / Effect Shader layer over unlit `v4` art ([theme.md](theme.md), [world1_spec.md](world1_spec.md)).

---

## 1. Three-Layer Runtime Rendering Stack

1. **Layer 1 — Unlit Static Art (`v4`)**:
   - Near-monochrome black ruins (`#0A0A0D`), dark brownish-black simplified tree trunks (`#130F0D`), flat unlit dark-olive leaves (`#1D261F`), pale warm cream sky (`#EAE7DA` → `#F4F2E8`).
2. **Layer 2 — Approved Biome Shader (`Preset B: Luminous Canopy`)**:
   - Selective smooth green lift (`1.0 + greenness * (0.48 + shaft * 0.48)`) bringing the living forest canopies and moss to a vibrant, readable *Hollow Knight: Greenpath* brightness without breaking ruin silhouettes.
   - Gentle diagonal volumetric mist shafts pouring through the shattered dome & forest canopy + subtle soft-light bloom.
3. **Layer 3 — Approved Focal Point-Light & Effect Shader (`Preset C: Shrine / Torch Glow`)**:
   - Additive radial point-light pools reserved strictly for **gameplay-important light sources**:
     - **Arcane Altars & Shrines**: Spectral jade-teal (`#4D9E9B` / `#6EE7B7` bloom) radiating from central sanctuary pedestals.
     - **Torches (คบไฟ) & Braziers**: Localized warm-amber or jade-flame point lights with subtle flicker (`sin(t)`) illuminating nearby pillars and guiding player navigation.
     - **Combat Telegraphs & Spells**: Parry glints (`#E5C16C`) and magic casts stand out sharply against the dark stone foreground.
