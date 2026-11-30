# Emberfall Souls

> **2D Side-Scrolling Dark Fantasy Sword & Magic Soulslike Action RPG**  
> Built for **PC** with an **AI-First Pure-Code Architecture** (TypeScript + Custom 2D Engine + Vite + Electron Desktop Wrapper).

---

## Vision & Core Pillars

1. **Soul Life (Soulslike Loop)**
   - Deliberate stamina-governed combat: 3-hit sword combo, Heavy Cleave, Parry/Riposte, and Dodge Roll with precise invulnerability frames (`i-frames`).
   - **Ashen Shrines (Bonfires)**: Rest to replenish HP, Mana, and Crimson Flasks, spend Soul Essence to level Vitality/Endurance/Strength/Intelligence, and respawn enemies.
   - **Corpse Run**: Dying drops all unspent Soul Essence as a glowing Ember Orb at your point of death—reclaim it before falling a second time.
2. **Fantasy 2D Side-Scrolling World**
   - Multi-layered dark-fantasy gothic ruins, platforms, lore tablets, and procedural ember/ash particle lighting.
   - **Sword & Sorcery**: Seamlessly weave steel combos with 4 spells (`Ember Bolt`, `Arcane Crescent`, `Aegis Soul Ward`, `Soul Tempest`).
3. **Adaptive Boss & Enemy AI**
   - Boss **Vaelor, The Ashen Warden** tracks player telemetry in real time (dodge direction, spell spam, parry fishing, engagement range) and dynamically shifts move weights plus Phase II (*Abyssal Pyre Unbound*).
   - Press **`F3`** in-game to toggle the live **Adaptive Boss AI Telemetry** overlay.

---

## Why TypeScript + Custom 2D Engine + Electron for AI-Developed PC Games?

For a PC game developed nearly **100% by AI** (especially for developers coming from **Unity**):
- **Zero opaque binary/GUI lock-in**: Unlike Unity `.unity` / `.prefab` / `.meta` files that require the Unity Editor GUI to wire and verify, every system, hitbox, state machine, level, and procedural visual lives in strictly-typed **TypeScript**.
- **Unity-like mental model**: Fixed 60Hz `FixedUpdate` deterministic simulation (`src/game/GameEngine.ts`), decoupled from Canvas rendering, with clean data configs (`src/data/`).
- **Autonomous AI verification**: AI agents can run headless combat/AI simulations via `npm test` (`vitest`) and verify builds via `npm run build` without requiring a GUI editor license.
- **Native PC Delivery**: Runs immediately on PC in browser dev mode (`npm run dev`) or as a standalone PC Desktop app via Electron (`electron/main.cjs`) with local disk save files (`emberfall-save.json`) and Xbox/PlayStation Gamepad + Keyboard/Mouse support.

---

## Controls (PC Keyboard / Mouse / Gamepad)

| Action | Keyboard / Mouse | Gamepad |
| :--- | :--- | :--- |
| Move Left / Right | `A` / `D` or `←` / `→` | Left Stick |
| Jump / Drop Platform | `Space` / `W` (`S + Space` drop) | `A` / `Cross` |
| Dodge Roll (i-frames) | `Shift` or `K` | `B` / `Circle` |
| Light Sword Combo (3-hit) | `J` / `Z` / `Left Click` | `RB` / `R1` |
| Heavy Sword Cleave | `U` / `X` / `Right Click` | `RT` / `R2` |
| Parry / Deflect | `Q` / `L` | `LB` / `L1` |
| Cast Magic Spell | `C` / `I` | `X` / `Square` |
| Cycle Spell | `Tab` / `1-4` | `LT` / `L2` |
| Crimson Flask (Heal) | `R` / `H` | `Y` / `Triangle` |
| Rest at Shrine | `E` / `F` | — |
| Toggle Live Balance Tuner | `F2` | — |
| Toggle AI Telemetry | `F3` | — |

---

## Quick Start (PC)

```bash
# 1. Install dependencies
npm install

# 2. Run automated combat & Adaptive AI tests
npm test

# 3. Play on PC (Vite local dev server)
npm run dev

# 4. Build production bundle
npm run build
```

### Standalone PC Desktop App (Electron)
To package or run as a standalone PC `.exe` desktop application:
```bash
npm install -D electron electron-builder concurrently
npm run pc:dev
# or build installer (configured in electron-builder.yml):
npm run pc:build
```

---

## Project Structure

- `src/engine/` — Input buffering (`InputManager`), procedural Web Audio (`AudioEngine`), `Camera2D`, hybrid PC/browser `SaveSystem`, core types
- `src/data/` — Frame data, morphing weapons (`weapons.ts`), Skill Tree (`skillTree.ts`), live tuning (`tuningConfig.ts`), EN/TH localization (`locale.ts`), spells, enemy/boss archetypes, world map layout
- `src/game/` — `Player`, `SkillMergeSystem`, `Enemy`, `AdaptiveBossAI`, `Projectile`, `ParticleSystem`, `World`, `GameEngine`
- `src/ui/` — Dark Fantasy HUD, Live Balance Tuner (`F2`), Bonfire Level-Up Sanctuary, Boss Health Bar, AI Telemetry Panel (`F3`)
- `electron/` — Native PC desktop window and file save IPC bridge
- `docs/` — [Theme & Art Bible](docs/theme.md), [Model & Animation Spec](docs/model_spec.md), [Skill Tree & Ultimate Merge](docs/SKILL_TREE_AND_ULTIMATE.md), [World 1 Scene Spec](docs/world1_spec.md), [Shader & Lighting Spec](docs/shader_lighting_spec.md), [Game Design Document](docs/GAME_DESIGN.md), [AI Development Guide](docs/AI_DEVELOPMENT_GUIDE.md), & [Publishing Roadmap](docs/PUBLISHING_ROADMAP.md)
- `tests/` — Headless Vitest suites for Soulslike combat, Skill Merge system, and Adaptive Boss AI
