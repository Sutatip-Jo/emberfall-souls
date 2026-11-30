import { describe, expect, it } from 'vitest';
import { FIXED_DT, PLAYER_CONFIG } from '../src/data/playerConfig';
import { resetTuningConfig, TUNING_CONFIG } from '../src/data/tuningConfig';
import { GameEngine } from '../src/game/GameEngine';

describe('Soulslike Combat & Soul Life Mechanics', () => {
  it('grants invulnerability frames during dodge roll and blocks damage', () => {
    const engine = new GameEngine();
    const initialHp = engine.player.hp;

    engine.input.pushBuffer('roll');
    // Advance 3 ticks (~0.05s, inside roll i-frames window 0.03s..0.28s)
    for (let i = 0; i < 4; i++) {
      engine.fixedUpdate(FIXED_DT);
    }

    expect(engine.player.state).toBe('roll');
    expect(engine.player.isInvulnerable()).toBe(true);

    const dealt = engine.player.takeDamage(40, 100, -50);
    expect(dealt).toBe(0);
    expect(engine.player.hp).toBe(initialHp);
  });

  it('drops souls on death and allows reclaiming them on corpse run', () => {
    const engine = new GameEngine();
    engine.player.souls = 350;
    engine.player.x = 620;
    engine.player.y = 682;

    // Deal lethal damage
    engine.player.takeDamage(999, 0, 0);
    // Step until death triggers soul drop and respawn
    for (let i = 0; i < 160; i++) {
      engine.fixedUpdate(FIXED_DT);
    }

    expect(engine.player.souls).toBe(0);
    expect(engine.droppedSouls).not.toBeNull();
    expect(engine.droppedSouls?.amount).toBe(350);

    // Walk/teleport player onto dropped soul orb to reclaim
    engine.player.x = engine.droppedSouls!.x - engine.player.w * 0.5;
    engine.player.y = engine.droppedSouls!.y - engine.player.h * 0.5;
    engine.fixedUpdate(FIXED_DT);

    expect(engine.droppedSouls).toBeNull();
    expect(engine.player.souls).toBe(350);
  });

  it('staggers an enemy when a parryable strike lands inside the parry window', () => {
    const engine = new GameEngine();
    const swordsman = engine.enemies.find((e) => e.archetype.id === 'hollow_swordsman')!;

    swordsman.x = engine.player.x + 40;
    swordsman.y = engine.player.y;
    swordsman.facing = -1;
    swordsman.state = 'windup';
    swordsman.stateTimer = 0.36;

    engine.input.pushBuffer('parry');
    // Step 6 ticks (~0.10s): enemy finishes 0.42s windup into active swing while player parry is active (0.04s..0.20s)
    for (let i = 0; i < 6; i++) {
      engine.fixedUpdate(FIXED_DT);
    }

    expect(swordsman.state).toBe('staggered');
    expect(engine.player.hp).toBe(engine.player.maxHp);
  });

  it('refills vitals, flasks, and respawns enemies when resting at a bonfire', () => {
    const engine = new GameEngine();
    engine.player.hp = 20;
    engine.player.flaskCharges = 0;

    const enemy = engine.enemies[0];
    enemy.hp = 0;
    enemy.state = 'dead';

    engine.restAtBonfire('outskirts_shrine', 'Ashen Outskirts Shrine');

    expect(engine.player.hp).toBe(engine.player.maxHp);
    expect(engine.player.flaskCharges).toBe(PLAYER_CONFIG.flask.maxCharges);
    expect(enemy.state).toBe('patrol');
    expect(enemy.hp).toBe(enemy.maxHp);
  });

  it('applies LiveTuningConfig sword damage scaling and resets cleanly', () => {
    const engine = new GameEngine();
    TUNING_CONFIG.swordDamageScale = 2.0;

    engine.input.pushBuffer('lightAttack');
    for (let i = 0; i < 8; i++) {
      engine.fixedUpdate(FIXED_DT);
      if (engine.player.activeHitbox) break;
    }

    expect(engine.player.activeHitbox?.damage).toBe(Math.round(engine.player.baseSwordDamage * 2.0));
    resetTuningConfig();
    expect(TUNING_CONFIG.swordDamageScale).toBe(1.0);
  });
});
