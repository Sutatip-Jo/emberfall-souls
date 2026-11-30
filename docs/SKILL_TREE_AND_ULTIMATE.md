# Skill Tree & Ultimate Merge System (`SKILL_TREE_AND_ULTIMATE.md`)

> **Core Gameplay Differentiator** — Morphing 5-Weapon Void-Aura Arsenal with Buff / Damage / Passive Skill Categories and Tier 1–2–3 Accelerated Ultimate Merge.

---

## 1. Weapon & Skill Framework (LOCKED)

### 5 Weapon Forms (`1 Weapon : Many Skills`)
1. **หมัด (`void_fists`)** — 4-hit ultra-fast brawler strikes
2. **ดาบยาว (`aura_longsword`)** — Balanced 3-hit slash cadence
3. **เคียวใหญ่ (`abyssal_scythe`)** — Wide 2-hit extended reap arcs
4. **โล่ (`aegis_shield`)** — Heavy guard-bash & wide parry stability
5. **ดาบคู่ (`twin_blades`)** — Rapid 5-hit dual-blade flurries

- Players have no fixed weapon and may swap their **Equipped Basic Weapon** freely (changing normal-attack animations).
- Casting any Skill instantaneously morphs the Void-Aura into that Skill's assigned weapon (`1 Weapon Form : Multiple Skills`).

### 3 Skill Categories & Full-Game Target Scope (`~40 Skills`)
- **Passive (`~10 skills`)**: Always-active traits (`allowedTiers: []` — not slotted into Ultimate Merge).
- **Buff (`~20 skills`)**: Tempo, guard, or infusion skills spanning **Tier 1, 2, and/or 3** (`allowedTiers` can be `[1,2,3]`, `[1,2]`, or single-tier `[1]`).
- **Damage (`~10 skills`)**: Offensive strikes spanning **Tier 2 and/or 3** (`[2,3]`, or single-tier `[3]`).

### Tier 1 / 2 / 3 = Ultimate Merge Slot Positions
- Tiers represent **merge positions**, not power level.
- Some skills work flexibly across `[1,2,3]`, some only in `[2,3]` or a single tier, and passives stay outside tiers (`[]`).
- **Ultimate Trigger**: Accelerates (`2.5x`) and executes the merged `[Tier 1 + Tier 2 + Tier 3]` skill animations in one fluid chain within the **Resonance Cap (`10`)** — no giant standalone screen-nuke skill.
