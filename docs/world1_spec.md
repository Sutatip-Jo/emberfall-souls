# World 1 Scene & Modular Stitch Specification (`world1_spec.md`)

> **Governance**: Must follow [theme.md](theme.md) (1,000 Years After the Fall — Overgrown Muted Green Forest & Colossal Trees) and [model_spec.md](model_spec.md) (High-Detail Pixel Art).

---

## 1. Modular Panorama Strategy ("ต่อภาพทีละช่วง")

World 1 is assembled from **anchor-locked horizontal `16:9` pixel-art segments** sharing:
- **Ground Floor Datum**: Flat continuous mossy carved-stone ground line at the **bottom 18%** of every segment.
- **Scale Benchmark ("1,000-Year Growth")**: Colossal ancient trees rise **above the top edge of the ruined palace dome**, dwarfing the ancient stonework in thick roots, hanging vines, and mossy foliage.
- **Lighting & Palette**: Soft, breathable misty sage-green forest atmosphere (`#3A4F41` → `#8EA192`) with gentle filtered sunbeams—bright enough for crisp readability without being garish.

---

## 2. World 1 Segment Layout (`Left → Center → Right`)

| Order | Segment ID | Visual Composition | Gameplay Role |
| :---: | :--- | :--- | :--- |
| **1** | `W1-L` (`world1_v2_left_forest`) | Colossal ancient trees towering out of frame, soft misty green sunbeams, half-buried broken dome & tilted rune obelisk (`#4D8C8A`) wrapped in giant roots and moss | Approach & early Hollow Swordsman / Ash Acolyte skirmishes |
| **2** | `W1-C` (`world1_v2_center_dome`) | Ruined circular palace dome dwarfed by massive 1,000-year trees & giant roots rising higher than the dome; mossy broken arches, dormant rune altar & dying Shrine ember (`#C85A2B`) | Central Sanctuary / Ashen Shrine Bonfire & Lore Hub |
| **3** | `W1-R` (`world1_v2_right_forest`) | Stone steps descending from the mossy palace wing into colossal towering forest trunks, shattered dome ribs, fallen pillars & rune stones engulfed in ferns and roots | Outskirts gauntlet leading toward Sentinel & Sanctum Boss Gate |

---

## 3. Stitching Rules
- Pass `W1-C` as style & ground-line reference when generating any adjacent segment.
- Trim duplicate edge archways if needed and crossfade `40–48px` misty bands horizontally so trees and ground line join cleanly.
