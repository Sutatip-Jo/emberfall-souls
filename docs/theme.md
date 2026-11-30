# Emberfall Souls — Theme & Art Direction Bible (`theme.md`)

> **Master Governance Document** — All environments, characters, UI, lighting, VFX, and AI-generated assets MUST adhere strictly to this theme specification.

---

## 1. Core Fantasy & Emotional Tone

- **Genre**: 2D Side-Scrolling Fantasy Sword & Magic Soulslike
- **World Premise ("1,000 Years After the Fall — The Restored World")**:
  - A millennium ago, an advanced arcane civilization collapsed when its **Grand Pyre Lattice** fractured.
  - Now, **1,000 years later, nature has completely healed and flourished**: living colossal trees with lush leafy canopies tower high above the silent shattered domes, wrapping ancient stone ruins in vibrant moss, ferns, vines, and warm dappled sunlight.
  - **No bleak dead-tree horror in World 1** — instead, the atmosphere is **serene, living, poetic post-apocalypse** (*NieR:Automata* City Ruins / *Castle in the Sky* feel, translated into Fantasy Magic).
- **Visual References**:
  - **World Mood & Living Ruin (*NieR:Automata* City Ruins)**: Lush living greenery reclaiming silent ancient architecture, soft golden-white sunbeams, floating pollen/light motes, quiet beauty hiding lingering ancient guardians.
  - **Silhouette Readability (*Hollow Knight: Silksong*)**: Sleek **black-clad protagonist (`#070709`)** contrasting effortlessly against bright, breathable misty-green living forest backdrops.
  - **Pixel Art Craft**: High-detail 2D pixel art with refined, natural color harmony (not garish or cartoon-saturated).

---

## 2. Color Identity & Strict Palette Rules

### Core Philosophy
**Natural, restored living forest — breathable daylight mist & soft sunbeams, tasteful and NOT garish.**  
Trees and plants are **alive and leafy** (never dead/withered), while avoiding neon oversaturation. The black-clad hero (`#070709`) with pale silver/bone accents (`#E2DDD2`) remains the sharpest visual focal point on screen.

### Master Palette Tokens

| Role | Hex | Usage Rules |
| :--- | :--- | :--- |
| **Abyssal Black** | `#070709` | Hero coat/armor silhouette, sharp foreground crevices |
| **Forest Trunk Shadow** | `#1B241E` | Deep shaded tree bark, foreground stone base |
| **Weathered Ruin Stone** | `#3A403D` | Shattered ancient palace domes, obelisks, broken pillars |
| **Deep Living Canopy** | `#2D4A36` | Lush shaded leaves, deep forest foliage |
| **Vibrant Natural Moss** | `#4E7451` | Sunlit mossy stone tops, ferns, living leaf clusters |
| **Sunlit Canopy Gold-Green** | `#7E9E72` | Upper tree foliage catching filtered sunlight |
| **Warm Mist / Sky Glow** | `#C6D4C2` | Bright misty daylight sky, dappled sunbeam shafts, floating pollen motes |
| **Pale Ivory / Ash Trim** | `#E2DDD2` | Hero focal highlights (visor/collar/hair), sunlit stone edges, UI text |
| **Weathered Bronze** | `#8C724D` | UI borders, shrine filigree, antique hilts |
| **Shrine Ember (Warm Accent)** | `#D46A34` | Shrine flame, boss danger cues |
| **Parry Glint (Gold)** | `#E5C16C` | Strictly reserved for parryable attack flashes & deflect sparks |
| **Arcane Teal** | `#4D9E9B` | Dormant ancient runes, arcane sword-beams, mana bars |

### Forbidden Visual Choices
- ❌ Dead, leafless horror trees or bleak pitch-black ash skies in World 1.
- ❌ Oversaturated neon lime/radioactive greens.
- ❌ Busy foliage covering playable platforms or obscuring enemy attack telegraphs.

---

## 3. Scale, Layering & Depth Rules ("1,000-Year Living Overgrowth")

1. **Colossal Living Trees vs. Ancient Ruins Scale**:
   - Living thousand-year trees MUST **tower far higher (`1.8x – 3.0x`) than the shattered palace domes**, crowned with dense leafy branches and dappled sunlight.
2. **Far Background (`0.15x – 0.25x` parallax)**: Bright soft misty canopy haze (`#9CB29C` → `#C6D4C2`) with massive distant tree silhouettes.
3. **Midground Living Forest & Ruins (`0.4x – 0.6x` parallax)**: Leafy giant trunks, hanging vines, moss-covered domes, warm diagonal shafts of sunlight.
4. **Playable Foreground Plane (`1.0x`)**: Crisp stone walkways (`#232925`–`#3A403D`) bordered with moss and pale stone trim (`#C6D4C2`) for clear platforming.
5. **Characters (`1.0x`)**:
   - **Hero Silhouette**: Sleek black-clad figure (`#070709`) with **Pale Ivory accents (`#E2DDD2`)** popping cleanly against the bright living green forest.

---

## 4. Zone Visual Progression

1. **Zone 1 — Overgrown Sanctuary Woods (1,000 Years Later)**: Living colossal leafy forest, warm sunbeams, wildflowers & ferns, shattered palace dome reclaimed by nature.
2. **Zone 2 — Sunken Arcane Vault**: Subterranean moss-and-root-draped halls with clear reflective pools and faint teal runes.
3. **Zone 3 — Sanctum of the Ancient Core (Boss Arena)**: Massive sun-shafted ruined cathedral rotunda pierced by giant living roots.
