# World 1 Scene & Modular Stitch Specification (`world1_spec.md`)

> **Governance**: Must follow [theme.md](theme.md) (Unlit Near-Monochrome Living Forest, Simplified Silhouettes, Runtime Shader Lighting) and [model_spec.md](model_spec.md).

---

## 1. Visual Target (`v4/v5` Production Spec)

1. **Near-Monochrome ("Almost B&W") + Tuned Muted Sky**: Heavily reduced saturation across static art; background sky lowered ~40% toward muted dark-slate mist (`#748872`–`#8A9684` after shader) so it never looks blinding white.
2. **Simplified Tree Details & Black Ruins**: Cleaner bark & foliage clusters; dark brownish-black trunks (`#130F0D`); near-black stone architecture (`#0A0A0D`–`#191B1F`).
3. **Unlit Foliage**: Static leaves stay flat/unlit (`#1D261F`–`#2B362D`) so runtime **Preset B + Preset C** shaders drive all illumination.

---

## 2. World 1 Segment & Gameplay Layout (`Left → Center → Right`)

| Order | Segment ID | Visual & Level Design Features |
| :---: | :--- | :--- |
| **1** | `W1-L` (`world1_v5_left_cave`) | Simplified dark trunks, fallen half-dome & obelisk, plus a **modest collapsed cave-pit drop-down** (`~192px` wide broken stone chasm with hanging roots) leading to the lower cavern route |
| **2** | `W1-C` (`world1_v5_center_platforms`) | Near-black shattered palace dome with **4 staggered *Silksong / Hollow Knight*-style mossy stone jump platforms** along the inner arches + central jade-lit Sanctuary altar |
| **3** | `W1-R` (`world1_v4_right_forest`) | Simplified colossal trunks, black collapsed dome ribs, fallen pillars & rune stones leading toward the Sanctum Boss Arena |
