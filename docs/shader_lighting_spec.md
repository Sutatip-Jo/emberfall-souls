# Runtime Shader & Lighting Specification (`shader_lighting_spec.md`)

> **Governance**: Implements the Two-Layer Lighting Rule defined in [theme.md](theme.md) over unlit background art ([world1_spec.md](world1_spec.md)).

---

## 1. Why Unlit Art + Runtime Green Shader?

Static background art (`v4`) is intentionally kept **unlit and near-monochrome** (black ruins, dark brown-black trunks, flat unlit foliage, pale cream sky). All atmosphere, light shafts, and color pops are applied at runtime via the **Shader / Material Pass**:
- Keeps character silhouette contrast clean regardless of biome.
- Allows dynamic intensity shifts (entering a sanctuary, Boss Phase II darkening, spell flashes).

---

## 2. Three Green Shader Presets (Look-Dev Benchmarks)

1. **Preset A — Soft Canopy Emerald (`soft_emerald`)**
   - Selective green lift (`1.45x` on foliage channels) + gentle diagonal volumetric light shafts pouring through the shattered dome roof.
   - Keeps the black palace dome dark and solemn while catching subtle emerald rim haze.
2. **Preset B — Vivid Greenpath Sunlight (`vivid_greenpath`)**
   - Stronger luminous green canopy light (`1.85x`) + soft screen bloom across upper leaves and floor light pool.
   - Brighter, hopeful, *Hollow Knight: Greenpath* / *Ori* mood while preserving dark-clad hero contrast.
3. **Preset C — Arcane Jade Shrine (`arcane_jade_altar`)**
   - Combines soft green canopy shafts with a localized **spectral jade-cyan radial light** rising from the cracked rune altar inside the dome.
