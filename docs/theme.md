# Emberfall Souls — Theme & Art Direction Bible (`theme.md`)

> **Master Governance Document** — All environments, characters, UI, lighting, VFX, and AI-generated assets MUST adhere strictly to this theme specification.

---

## 1. Core Fantasy & Emotional Tone

- **Genre**: 2D Side-Scrolling Fantasy Sword & Magic Soulslike
- **Art Style Direction**: **Anime Game / Anime Illustration** (clean expressive anime proportions, sharp cel/painterly linework, and agile knight armor silhouettes inspired by *Sword Art Online: Alicization [Alice]* & *DanMachi [Ais Wallenstein]*, reimagined in a muted dark/near-monochrome aesthetic — NOT heavy western realism).
- **World Premise ("1,000 Years After the Fall — Near-Monochrome Living Ruin")**:
  - A millennium after the ancient arcane civilization collapsed, colossal living trees have reclaimed the shattered domes and stone cities.
  - **Visual Aesthetic ("Almost Black & White, with Lingering Color")**:
    - The world is rendered in a **heavily desaturated, near-monochrome palette** where buildings and giant tree trunks read as deep dark silhouettes against a **muted misty backdrop**.
    - Only **subtle lingering color** remains in the unlit muted-green foliage, faint dark-brownish bark, and dormant rune traces—creating high atmospheric contrast while keeping the scene calm and uncluttered.

---

## 2. Two-Layer Lighting Pipeline Rule (CRITICAL)

- **Static Background & Tile Art MUST BE UNLIT (Zero Baked Sunbeams / Zero Baked Light)**:
  - Never bake dramatic god-rays, bright rim lighting, or glow blooms into static background or tree sprites.
  - Foliage and ruins use **flat, shadowed/unlit base values** so they respond cleanly to the game engine's **Runtime Light / Shader / Material Layer** (e.g., additive mist shafts, dynamic Shrine firelight, spell illumination, and screen-space grading).

---

## 3. Master Palette Tokens (Near-Monochrome + Lingering Color)

| Role | Hex | Usage Rules |
| :--- | :--- | :--- |
| **Ruin Black** | `#0A0A0D` | Shattered palace domes, gothic arches, pillars, foreground ground base |
| **Ruin Charcoal Edge** | `#191B1F` | Minimal structural separation on black buildings (still reads black overall) |
| **Dark Bark Brown-Black** | `#130F0D` | Simplified colossal tree trunks & giant roots (very dark brownish-black) |
| **Bark Mid-Shadow** | `#1F1915` | Subtle simplified bark separation (low contrast, minimal noise) |
| **Unlit Canopy Deep Green** | `#1D261F` | Shadowed living foliage clusters (low saturation, almost grayscale-green) |
| **Unlit Foliage Mid** | `#2B362D` | Subtle lingering olive-green on leaves without baked sunlight |
| **Pale Ivory-Cream Sky** | `#EAE7DA` → `#F4F2E8` | Bright, pale warm off-white misty backdrop (yellow-tinted toward white) |
| **Midground Mist Silhouette** | `#B8B9AF` / `#7C8078` | Simplified distant giant trees fading smoothly into pale sky |
| **Lingering Rune Teal** | `#3F6F6D` | Very muted dormant runes (brightened only by runtime shaders) |
| **Runtime Light Accents** | `#D9B25F` / `#C85A2B` | **Applied by runtime shaders/VFX only**: Parry Glint, Shrine fire, spells |

---

## 4. Simplification & Readability Rules

1. **Simplified Bark & Leaf Shapes**:
   - Tree trunks and leaf clusters MUST use **clean, readable silhouettes and broad anime pixel shading** rather than noisy hyper-detailed bark cracks or tiny stray leaf noise.
2. **Black Architecture**:
   - Ancient domes, columns, and ruined halls read as **near-black silhouettes** so the foreground plane and midground ruins never visually compete with combat.
3. **Reference Archive**:
   - `v3` (`world1_v3_*`) preserves the **layout & scale composition reference**; `v4` (`world1_v4_*`) defines the **Unlit Near-Monochrome palette**; **`v6` (`world1_anime_pixel_v6`)** is the **HD Anime Pixel / Anime Game Stage Target** matching the `128px` Female Void-Aura Knight.
