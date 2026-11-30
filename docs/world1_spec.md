# World 1 Scene & Modular Stitch Specification (`world1_spec.md`)

> **Governance**: Must follow [theme.md](theme.md) (Unlit Near-Monochrome Living Forest, Simplified Silhouettes, Runtime Shader Lighting) and [model_spec.md](model_spec.md).

---

## 1. Visual Target (`v4` Production Spec vs `v3` Layout Ref)

- **Composition & Scale Reference (`v3`)**: Preserves the approved `1,000-year` scale where colossal leafy trees tower above the shattered central palace dome and scattered left/right ruins.
- **Production Visual Style (`v4`)**:
  1. **Near-Monochrome ("Almost B&W")**: Heavily reduced color saturation across the entire scene, leaving only faint lingering color.
  2. **Simplified Tree Details**: Cleaner, less busy trunk bark and broader leaf clusters; trunk tone shifted darker toward **dark brownish-black (`#130F0D`)**.
  3. **Unlit Foliage & No Baked Light**: Remove baked sunbeams and bright leaf highlights—leaves stay in **flat unlit muted dark-green (`#1D261F` – `#2B362D`)** so real-time game Lights/Shaders handle all illumination.
  4. **Black Architecture**: Palace dome, arches, obelisks, and columns rendered in **near-black (`#0A0A0D` – `#191B1F`)**.
  5. **Brighter Pale Cream-White Sky**: Background luminous mist shifted slightly whiter/paler warm off-white (`#EAE7DA` → `#F4F2E8`).

---

## 2. World 1 Segment Layout (`Left → Center → Right`)

| Order | Segment ID | Visual Composition |
| :---: | :--- | :--- |
| **1** | `W1-L` (`world1_v4_left_forest`) | Simplified dark brown-black colossal trunks, unlit muted-green foliage, black fallen half-dome & rune obelisk against pale cream-white mist |
| **2** | `W1-C` (`world1_v4_center_dome`) | Near-black shattered palace dome dwarfed by simplified colossal 1,000-year trees; unlit dark mossy vines & pale misty sky (no baked sunbeams) |
| **3** | `W1-R` (`world1_v4_right_forest`) | Simplified colossal trunks, unlit muted foliage, black collapsed dome ribs, fallen pillars & rune stones against pale mist |
