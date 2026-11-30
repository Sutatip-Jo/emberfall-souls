# AI-Autonomous Development Guide

This repository is engineered so an AI coding agent can build, expand, test, and refactor the entire **Full Game** autonomously without requiring a visual GUI editor.

## Unity-to-Emberfall Mental Model

| Unity Concept | Emberfall Equivalent |
| :--- | :--- |
| `FixedUpdate()` (60Hz) | `GameEngine.fixedUpdate(FIXED_DT)` |
| `Rigidbody2D` + `Collider2D` | `World.resolvePhysics(entity, dt)` (AABB + one-way platforms) |
| `Input.GetButtonDown` + Buffer | `InputManager.consumeBuffered(action)` (160ms Soulslike buffer) |
| `ScriptableObject` Data | `src/data/*.ts` (`playerConfig.ts`, `spells.ts`, `enemies.ts`, `worldMap.ts`) |
| `Animator` State Machine | Explicit `PlayerState` / `EnemyState` finite state machines |
| `PlayerPrefs` / JSON Save | `SaveSystem` (Electron PC disk JSON + LocalStorage fallback) |

## Rules for AI Contributors
1. **Follow Art & Model Governance**: Before creating or updating any sprite, character, enemy, background, UI color, or VFX, read and obey [docs/theme.md](theme.md) and [docs/model_spec.md](model_spec.md) (muted dark obsidian palette, black-clad silhouette contrast, pixel-grid hybrid rig + frame VFX).
2. **Keep Simulation Headless-Compatible**: Never call `document` or `window` inside `src/game/` or `src/data/`. All DOM rendering belongs in `src/ui/` and `src/main.ts` so `vitest` can run full physics & combat ticks headlessly.
3. **Data-Driven Expansion**: Add new spells in `src/data/spells.ts`, new enemies/bosses in `src/data/enemies.ts`, and new regions/platforms in `src/data/worldMap.ts`.
4. **Always Verify Before Committing**:
   ```bash
   npm test       # Headless combat & adaptive AI verification
   npm run build  # Strict TypeScript check + Vite bundle
   ```
