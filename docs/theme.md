# Emberfall Souls — Theme & Art Direction Bible (`theme.md`)

> **Master Governance Document** — All environments, characters, UI, lighting, VFX, and AI-generated assets MUST adhere strictly to this theme specification.

---

## 1. Core Fantasy & Emotional Tone

- **Genre**: 2D Side-Scrolling Dark Fantasy Sword & Magic Soulslike
- **World Premise ("The Extinguished Arcane World")**:
  - A once-mighty civilization powered by bound Soul-Magic collapsed when its **Grand Pyre Lattice** fractured.
  - Now only silent gothic monoliths, dormant mana-constructs, ash-buried libraries, and lingering echoes of fallen spellblades remain.
- **Tone References**:
  - **World Mood & Tragedy (*NieR:Automata*, translated into Dark Fantasy Magic)**: Quiet, poetic desolation; ancient arcane ruins reclaimed by ash and mist; tragic bosses who are remnants guarding dead oaths rather than cartoonish villains.
  - **Visual Readability & Silhouette (*Hollow Knight: Silksong*)**: Deep obsidian foregrounds and a sleek, black-clad agile protagonist whose movement and blade arcs remain razor-sharp against hazy, desaturated backdrops.
  - **Gritty Weight & Architecture (*Blasphemous / Moonscars*)**: High-detail dark-fantasy pixel masonry, cracked statues, muted metalwork, and solemn liturgical atmosphere.

---

## 2. Color Identity & Strict Palette Rules

### Core Philosophy
**Muted, low-saturation, high-contrast darkness.**  
Never use garish, hyper-saturated neon colors or bright rainbow gradients. Color is rationed strictly for **gameplay readability** (telegraphs, parry sparks, soul orbs, bonfire flames).

### Master Palette Tokens

| Role | Hex | Usage Rules |
| :--- | :--- | :--- |
| **Abyssal Black** | `#070709` | Deepest shadows, foreground silhouettes, hero base cloak/armor |
| **Obsidian Slate** | `#121216` | Midground architecture, stone flooring, UI modal surfaces |
| **Ashen Charcoal** | `#1E1F26` | Secondary stone masonry, ruined columns |
| **Mist Grey** | `#4A4E5A` | Atmospheric fog, far parallax towers, rain/ash haze |
| **Pale Ash / Bone** | `#CFC9BE` | Hero focal highlights (mask/visor/hair trim), stone edges, lore text |
| **Tarnished Silver** | `#8E94A0` | Steel sword blades, muted armor edges |
| **Weathered Bronze** | `#8C724D` | UI borders, shrine filigree, antique hilts (never bright yellow gold) |
| **Dying Ember (Warm Accent)** | `#C85A2B` | Bonfire core, boss windup danger cues, ember sparks |
| **Parry Glint (Gold)** | `#D9B25F` | Strictly reserved for parryable attack flashes & successful deflect sparks |
| **Muted Spectral Cyan** | `#4D8C8A` | Arcane sword-beams, mana bars, dormant rune inscriptions |
| **Withered Crimson** | `#7F1D1D` | HP bar, Crimson Flask, Phase II Boss abyssal aura |

### Forbidden Visual Choices
- ❌ Neon cyberpunk pinks/purples or oversaturated RGB glow.
- ❌ Pure `#FFFFFF` fills across large surfaces (reserve near-white only for `1–2px` impact hit-flashes).
- ❌ Cluttered busy backgrounds that obscure enemy windup telegraphs.

---

## 3. Layering & Depth Separation (Silksong-Inspired)

To keep combat readable at high speed in 2D side-scrolling:

1. **Far Background (`0.15x – 0.25x` parallax)**: Low-contrast misty spires, pale veiled moon, desaturated `#121216`–`#282A33` haze. Zero sharp black outlines.
2. **Midground Ruins (`0.4x – 0.6x` parallax)**: Broken gothic arches, hanging chains, dormant rune monoliths softened by distance fog.
3. **Playable Foreground Plane (`1.0x`)**: High-contrast dark stone (`#0B0B0E`–`#1E1F26`) with crisp top-edge highlights (`#4A4E5A`) so platforms and ledges are unmistakable.
4. **Characters & VFX (`1.0x`)**:
   - **Hero Silhouette**: Sleek black-clad figure (`#070709` coat/armor) with **Pale Ash/Silver focal accents** (`#CFC9BE`) on collar/hair/visor and flowing cape so posture is readable even when overlapping dark enemies.
   - **Foreground Framing (`1.15x` parallax, optional)**: Out-of-focus dark pillars passing near bottom/top edges for cinematic depth.

---

## 4. Zone Visual Progression (Full Game Biomes)

1. **Zone 1 — Ashen Outskirts (Dormant Relay)**: Ash snowfall, shattered outer aqueducts, dying shrine pyres, pale overcast moonlight.
2. **Zone 2 — Sunken Arcane Vault**: Subterranean rune-carved archives, quiet dripping stone, faint spectral cyan reflections in shallow black water.
3. **Zone 3 — Sanctum of the Fractured Pyre (Boss Arena)**: Vast ruined cathedral nave; towering stone pillars, lingering ember ash, crimson heat distortion in Phase II.
4. **Planned Expansion Biomes**: *Frost-Veiled Belfry* (silver frost & black iron), *The Silent Conduit* (ancient collapsed magic core).

---

## 5. UI & Typography Mood

- **HUD**: Minimalist, thin `1px` Weathered Bronze (`#8C724D`) framing on near-transparent Obsidian (`rgba(10, 10, 13, 0.85)`).
- **Fonts**: `Cinzel` (serif for titles, boss names, area banners) + `Inter` (clean sans-serif for stats & tooltips).
- **Banners**: Full-width subtle vignette bars (`ASHES FALLEN`, `SOULS RECLAIMED`, `HEIR OF ASH FELLED`) with quiet fade transitions.
