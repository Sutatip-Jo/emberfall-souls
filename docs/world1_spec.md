# World 1 Scene & Modular Stitch Specification (`world1_spec.md`)

> **Governance**: Must follow [theme.md](theme.md) (Muted Extinguished Arcane palette, Silksong/NieR atmosphere) and [model_spec.md](model_spec.md) (High-Detail Pixel Art).

---

## 1. Modular Panorama Strategy ("ต่อภาพทีละช่วง")

Because World 1 spans a wide side-scrolling distance (`~4,400+` world units), generating the entire zone in one image breaks pixel scale and horizon alignment. Instead, World 1 is assembled from **anchor-locked horizontal segments** sharing:
- **Ground Floor Datum**: Flat continuous carved-stone ground line at the **bottom 18%** of each `16:9` segment (`y = 630` on a `768px` high canvas).
- **Sky & Atmosphere**: Overcast ash-snowfall twilight (`#121216` → `#282A33`) with low-contrast mist trees in the far layer.
- **Crossfade / Wing Trimming**: Overlapping `40–48px` mist bands at segment boundaries for seamless horizontal stitching.

---

## 2. World 1 Segment Layout (`Left → Center → Right`)

| Order | Segment ID | Visual Composition | Gameplay Role |
| :---: | :--- | :--- | :--- |
| **1** | `W1-L` (`world1_left_forest`) | Dense dead black forest, mist, fallen half-dome ruin, tilted rune obelisk (`#4D8C8A`), broken gothic arch | Approach & early Hollow Swordsman / Ash Acolyte skirmishes |
| **2** | `W1-C` (`world1_center_dome`) | Massive shattered circular palace dome open to the ash sky, overgrown roots, cracked arcane altar + dying ember shrine (`#C85A2B`) | Central Sanctuary / Ashen Shrine Bonfire & Lore Hub |
| **3** | `W1-R` (`world1_right_forest`) | Stone steps descending from palace wing into dense dead forest, scattered collapsed dome ribs, sunken columns & buried rune slabs | Outskirts gauntlet leading toward Sentinel & Sanctum Boss Gate |

---

## 3. Future Horizontal Extensions
To extend World 1 further left or right without breaking scale:
1. Always pass `W1-C` or an adjacent segment as style/horizon reference.
2. Keep far-background trees misty and low-contrast so the **Black-Clad Spellblade** (`#070709` + `#CFC9BE`) stays razor-sharp against the mist.
3. Add foreground silhouette pillars (`1.15x` parallax) only along non-combat edges or thin bottom/top framing.
