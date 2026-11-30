# Emberfall Souls — Theme & Art Direction Bible (`theme.md`)

> **Master Governance Document** — All environments, characters, UI, lighting, VFX, and AI-generated assets MUST adhere strictly to this theme specification.

---

## 1. Core Fantasy & Emotional Tone

- **Genre**: 2D Side-Scrolling Dark Fantasy Sword & Magic Soulslike
- **World Premise ("1,000 Years After the Fall of the Arcane Civilization")**:
  - A millennium ago, an advanced arcane civilization powered by bound Soul-Magic collapsed when its **Grand Pyre Lattice** shattered.
  - Over 1,000 years, nature reclaimed the dead stone cities: **colossal ancient trees have grown far taller than the ruined palace domes**, wrapping cracked monoliths and dormant mana-altars in deep moss, hanging vines, and misty filtered sunlight.
- **Tone References**:
  - **World Mood & Tragedy (*NieR:Automata* City Ruins, translated into Dark Fantasy Magic)**: Poetic, quiet post-apocalyptic beauty—overgrown ancient stonework, mossy dormant runes, dappled misty light, and tragic guardians still keeping thousand-year oaths.
  - **Visual Readability & Silhouette (*Hollow Knight: Silksong* / *Greenpath*)**: Breathable, misty muted-green atmospheric backdrops that make the sleek **black-clad protagonist (`#070709`)** razor-sharp and unmistakable during fast combat.
  - **Gritty Pixel Craft (*Blasphemous / Moonscars*)**: High-detail dark-fantasy pixel masonry, cracked statues, roots, and weathered stone textures.

---

## 2. Color Identity & Strict Palette Rules

### Core Philosophy
**Brighter, breathable, overgrown dark fantasy — muted & natural, NEVER garish or oversaturated.**  
Avoid both pitch-black muddiness AND neon cartoon greens. Use misty sage, mossy olive, and soft filtered daylight shafts to give depth, while reserving intense color strictly for **combat telegraphs, parry sparks, soul orbs, and dying shrine embers**.

### Master Palette Tokens

| Role | Hex | Usage Rules |
| :--- | :--- | :--- |
| **Abyssal Black** | `#070709` | Hero coat/armor silhouette, deepest foreground roots, sharp stone crevices |
| **Canopy Deep Shadow** | `#121A16` | Thick ancient tree trunks, deep forest shadows, foreground stone base |
| **Weathered Ruin Slate** | `#23282B` | Ancient shattered palace masonry, broken domes, obelisks |
| **Muted Moss Sage** | `#3A4F41` | Overgrown vines, mossy stones, mid-layer dense forest foliage |
| **Lichen Olive** | `#5B705D` | Lit moss edges, sunlit fern clusters, canopy highlights |
| **Misty Canopy Haze** | `#8EA192` | Soft filtered sky mist, distant tree haze, dappled sunbeam shafts |
| **Pale Ash / Bone** | `#CFC9BE` | Hero focal highlights (visor/collar/hair trim), weathered stone edges, UI text |
| **Weathered Bronze** | `#8C724D` | UI borders, shrine filigree, antique hilts |
| **Dying Ember (Warm Accent)** | `#C85A2B` | Bonfire core, boss danger cues, warm ember sparks |
| **Parry Glint (Gold)** | `#D9B25F` | Strictly reserved for parryable attack flashes & successful deflect sparks |
| **Muted Spectral Cyan** | `#4D8C8A` | Dormant ancient runes, arcane sword-beams, mana bars |
| **Withered Crimson** | `#7F1D1D` | HP bar, Crimson Flask, Boss Phase II abyssal aura |

### Forbidden Visual Choices
- ❌ Oversaturated neon green, bright cartoon grass, or hyper-saturated RGB glow.
- ❌ Pitch-black backgrounds that swallow the black-clad hero's silhouette.
- ❌ Cluttered foreground foliage blocking playable platforms or enemy windup telegraphs.

---

## 3. Scale, Layering & Depth Rules ("1,000-Year Overgrowth")

1. **Colossal Nature vs. Ancient Ruins Scale**:
   - Millennia-old trees and massive root systems MUST **tower significantly higher (`1.8x – 3.0x`) than the shattered palace domes and stone arches**, visually communicating that 1,000 years have passed since the fall.
2. **Far Background (`0.15x – 0.25x` parallax)**: Soft, luminous misty sky (`#5B705D` → `#8EA192`) with huge distant ancient tree silhouettes faded into fog.
3. **Midground Ruins & Forest (`0.4x – 0.6x` parallax)**: Colossal gnarled trunks, hanging vines, shattered domes draped in moss, soft diagonal rays of filtered forest light.
4. **Playable Foreground Plane (`1.0x`)**: High-contrast dark stone walkways (`#121A16`–`#23282B`) with mossy cracks and pale bone edge trim (`#8EA192`/`#CFC9BE`) so footing is always crystal clear.
5. **Characters (`1.0x`)**:
   - **Hero Silhouette**: Sleek black-clad figure (`#070709`) with **Pale Ash/Silver focal accents (`#CFC9BE`)** — stands out cleanly against the brighter misty sage-green forest!

---

## 4. Zone Visual Progression (Full Game Biomes)

1. **Zone 1 — Overgrown Ashen Woods & Shattered Dome (1,000 Years After)**: Colossal ancient forest dwarfing broken arcane domes, soft misty daylight shafts, mossy rune obelisks, quiet Shrine fire.
2. **Zone 2 — Sunken Arcane Vault**: Subterranean moss-and-root-choked archive halls, shallow reflective water, faint spectral cyan rune echoes.
3. **Zone 3 — Sanctum of the Fractured Pyre (Boss Arena)**: Massive overgrown cathedral rotunda pierced by giant roots and sunlit mist, shifting to ember heat in Phase II.

---

## 5. UI & Typography Mood

- **HUD**: Minimalist `1px` Weathered Bronze (`#8C724D`) framing on translucent Dark Slate (`rgba(12, 16, 14, 0.84)`).
- **Fonts**: `Cinzel` (serif for titles, boss names, area banners) + `Inter` (clean sans-serif for stats & tooltips).
