import { ENEMY_SPAWNS, BONFIRES, BOSS_ARENA_TRIGGER_X, GROUND_Y, WORLD_HEIGHT } from '../data/worldMap';
import { getLevelUpCost } from '../data/playerConfig';
import { TUNING_CONFIG } from '../data/tuningConfig';
import { AudioEngine } from '../engine/AudioEngine';
import { Camera2D } from '../engine/Camera2D';
import { InputManager } from '../engine/InputManager';
import { createDefaultSave, persistSaveData } from '../engine/SaveSystem';
import { DroppedSouls, PlayerAttributes, Rect, SaveData } from '../engine/types';
import { BossTelemetrySnapshot } from './BossAI';
import { Enemy } from './Enemy';
import { ParticleSystem } from './ParticleSystem';
import { Player } from './Player';
import { Projectile } from './Projectile';
import { World } from './World';

export interface HudStateSnapshot {
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  mana: number;
  maxMana: number;
  souls: number;
  level: number;
  attributes: PlayerAttributes;
  flaskCharges: number;
  selectedSpell: Player['selectedSpell'];
  aegisActive: boolean;
  boss: {
    active: boolean;
    name: string;
    title: string;
    hp: number;
    maxHp: number;
    phase: 1 | 2;
    defeated: boolean;
    telemetry: BossTelemetrySnapshot | null;
  };
  nearbyPrompt: string | null;
  loreBanner: { title: string; text: string } | null;
  bonfireMenuOpen: boolean;
  bannerMessage: { title: string; subtitle: string; kind: 'death' | 'victory' | 'reclaim' | 'bonfire' } | null;
  showAiTelemetry: boolean;
  showTuningPanel: boolean;
  playTimeSeconds: number;
}

export class GameEngine {
  public player: Player;
  public enemies: Enemy[];
  public world: World;
  public particles: ParticleSystem;
  public projectiles: Projectile[] = [];
  public camera: Camera2D;
  public input: InputManager;
  public audio: AudioEngine;
  public saveData: SaveData;

  public droppedSouls: DroppedSouls | null = null;
  public bonfireMenuOpen = false;
  public showAiTelemetry = false;
  public showTuningPanel = false;
  public hitstopTimer = 0;

  private bannerTimer = 0;
  private bannerMessage: HudStateSnapshot['bannerMessage'] = null;
  private deathTimer = 0;
  private activeLore: { title: string; text: string } | null = null;
  private nearbyBonfireId: string | null = null;

  constructor(initialSave?: SaveData) {
    this.saveData = initialSave ?? createDefaultSave();
    this.player = new Player(this.saveData.attributes, this.saveData.level, this.saveData.souls);
    this.droppedSouls = this.saveData.droppedSouls;
    this.world = new World();
    this.particles = new ParticleSystem();
    this.camera = new Camera2D();
    this.input = new InputManager();
    this.audio = new AudioEngine();
    this.enemies = ENEMY_SPAWNS.map((def) => {
      const e = new Enemy(def);
      if (e.archetype.isBoss && this.saveData.defeatedBosses.includes(e.id)) {
        e.state = 'dead';
        e.hp = 0;
      }
      return e;
    });

    this.placePlayerAtBonfire(this.saveData.lastBonfireId);
    this.wireTelemetryHooks();
  }

  private wireTelemetryHooks(): void {
    const boss = this.getBoss();
    this.player.onDodgeEvent = (dir) => {
      if (boss?.arenaActivated && boss.isAlive) boss.bossAI?.recordDodge(dir);
    };
    this.player.onSpellCastEvent = () => {
      if (boss?.arenaActivated && boss.isAlive) boss.bossAI?.recordSpellCast();
    };
    this.player.onParryAttemptEvent = () => {
      if (boss?.arenaActivated && boss.isAlive) boss.bossAI?.recordParryAttempt();
    };
    this.player.onAttackEvent = (kind) => {
      if (boss?.arenaActivated && boss.isAlive) boss.bossAI?.recordPlayerAttack(kind);
    };
  }

  public getBoss(): Enemy | undefined {
    return this.enemies.find((e) => e.archetype.isBoss);
  }

  public placePlayerAtBonfire(bonfireId: string): void {
    const bf = BONFIRES.find((b) => b.id === bonfireId) ?? BONFIRES[0];
    this.player.x = bf.x - this.player.w * 0.5;
    this.player.y = bf.y - this.player.h;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.recomputeStats(true);
    this.player.state = 'idle';
  }

  public fixedUpdate(rawDt: number, viewW = 1280, viewH = 720): void {
    this.input.update(rawDt);

    if (this.input.consumeBuffered('toggleAiHud')) {
      this.showAiTelemetry = !this.showAiTelemetry;
    }
    if (this.input.consumeBuffered('toggleTuning')) {
      this.showTuningPanel = !this.showTuningPanel;
    }

    const dt = rawDt * TUNING_CONFIG.gameTimeScale;
    this.saveData.playTimeSeconds += dt;

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.bannerMessage = null;
      }
    }

    if (this.bonfireMenuOpen) {
      this.world.update(dt, this.particles);
      this.particles.update(dt);
      this.input.endFrame();
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.particles.update(dt * 0.35);
      this.input.endFrame();
      return;
    }

    // Handle interaction with Bonfires & Dropped Souls
    this.checkWorldInteractions();

    // Update Player
    const nearestEnemy = this.findNearestAliveEnemy();
    this.player.update(
      dt,
      this.input,
      this.audio,
      this.particles,
      this.projectiles,
      nearestEnemy?.getCenter()
    );
    this.world.resolvePhysics(this.player, dt, this.player.dropThroughTimer > 0);

    // Pitfall check
    if (this.player.y > WORLD_HEIGHT - 40 && this.player.state !== 'dead') {
      this.player.takeDamage(9999, 0, 0);
    }

    // Boss Arena Trigger
    const boss = this.getBoss();
    if (boss && boss.isAlive && !boss.arenaActivated && this.player.x >= BOSS_ARENA_TRIGGER_X) {
      boss.arenaActivated = true;
      this.world.bossArenaLocked = true;
      this.audio.playBossPhaseRoar();
    }

    // Update Enemies
    const pCenter = this.player.getCenter();
    const enemyDt = dt * TUNING_CONFIG.enemySpeedScale;
    for (const enemy of this.enemies) {
      enemy.update(enemyDt, pCenter, this.player.state !== 'dead', this.audio, this.particles, this.projectiles);
      this.world.resolvePhysics(enemy, enemyDt, false);
    }

    // Update Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.update(dt, this.particles, nearestEnemy?.getCenter());
      if (!proj.alive) {
        this.projectiles.splice(i, 1);
      }
    }

    // Combat Collisions
    this.resolveCombatHits();

    // Handle Death & Respawn Loop
    if (this.player.state === 'dead') {
      if (this.deathTimer === 0) {
        this.onPlayerDied();
      }
      this.deathTimer += dt;
      if (this.deathTimer >= 2.3) {
        this.respawnAtBonfire();
      }
    }

    // World & Camera
    this.world.update(dt, this.particles);
    this.particles.update(dt);
    this.camera.follow(
      pCenter.x,
      pCenter.y,
      this.player.facing,
      viewW,
      viewH,
      dt,
      this.world.bossArenaLocked
    );

    this.input.endFrame();
  }

  private checkWorldInteractions(): void {
    const pCenter = this.player.getCenter();

    // Auto-reclaim Dropped Souls on touch
    if (this.droppedSouls && this.player.state !== 'dead') {
      const dist = Math.hypot(pCenter.x - this.droppedSouls.x, pCenter.y - this.droppedSouls.y);
      if (dist < 42) {
        const reclaimed = this.droppedSouls.amount;
        this.player.souls += reclaimed;
        this.droppedSouls = null;
        this.audio.playHealChime();
        this.showBanner('SOULS RECLAIMED', `+${reclaimed} Soul Essence`, 'reclaim', 2.2);
        this.saveProgress();
      }
    }

    // Nearby Bonfire
    this.nearbyBonfireId = null;
    for (const bf of BONFIRES) {
      const dist = Math.hypot(pCenter.x - bf.x, pCenter.y - (bf.y - 20));
      if (dist < 64) {
        this.nearbyBonfireId = bf.id;
        if (this.input.consumeBuffered('interact') && this.player.state !== 'dead') {
          this.restAtBonfire(bf.id, bf.name);
        }
        break;
      }
    }

    // Lore Tablet proximity
    this.activeLore = null;
    for (const tab of this.world.tablets) {
      if (Math.hypot(pCenter.x - tab.x, pCenter.y - (tab.y - 20)) < 68) {
        this.activeLore = { title: tab.title, text: tab.text };
        break;
      }
    }
  }

  public restAtBonfire(bonfireId: string, name: string): void {
    this.saveData.lastBonfireId = bonfireId;
    if (!this.saveData.unlockedBonfires.includes(bonfireId)) {
      this.saveData.unlockedBonfires.push(bonfireId);
    }

    this.player.recomputeStats(true);
    this.world.bossArenaLocked = false;
    this.projectiles = [];

    for (const e of this.enemies) {
      if (!e.archetype.isBoss || !this.saveData.defeatedBosses.includes(e.id)) {
        e.respawn();
      }
    }

    this.bonfireMenuOpen = true;
    this.audio.playBonfireKindle();
    this.showBanner('ASHEN SHRINE KINDLED', name, 'bonfire', 2.0);
    this.saveProgress();
  }

  public closeBonfireMenu(): void {
    this.bonfireMenuOpen = false;
  }

  public levelUpAttribute(attr: keyof PlayerAttributes): boolean {
    const cost = getLevelUpCost(this.player.level);
    if (this.player.souls < cost) return false;

    this.player.souls -= cost;
    this.player.level += 1;
    this.player.attributes[attr] += 1;
    this.player.recomputeStats(true);
    this.audio.playBonfireKindle();
    this.saveProgress();
    return true;
  }

  private resolveCombatHits(): void {
    // Player melee/spell hitbox -> Enemies
    const pHitbox = this.player.activeHitbox;
    if (pHitbox) {
      for (const enemy of this.enemies) {
        if (!enemy.isAlive || pHitbox.hitIds.has(enemy.id)) continue;
        if (this.rectsOverlap(pHitbox.rect, enemy.getRect())) {
          pHitbox.hitIds.add(enemy.id);
          const isRiposte = enemy.state === 'staggered';
          const res = enemy.takeDamage(
            pHitbox.damage,
            pHitbox.poiseDamage,
            pHitbox.knockbackX,
            pHitbox.knockbackY,
            this.particles,
            this.audio
          );
          this.audio.playHitImpact(isRiposte || res.staggered);
          this.camera.shake(isRiposte ? 9 : 5, 0.16);
          this.hitstopTimer = isRiposte ? 0.08 : 0.035;

          if (res.killed) {
            this.onEnemyKilled(enemy);
          }
        }
      }
    }

    // Projectiles -> Enemies / Player
    for (const proj of this.projectiles) {
      if (!proj.alive) continue;
      const projRect = proj.getRect();

      if (proj.owner === 'player') {
        for (const enemy of this.enemies) {
          if (!enemy.isAlive || proj.hitIds.has(enemy.id)) continue;
          if (this.rectsOverlap(projRect, enemy.getRect())) {
            proj.hitIds.add(enemy.id);
            const res = enemy.takeDamage(
              proj.damage,
              proj.poiseDamage,
              Math.sign(proj.vx || 1) * 110,
              -40,
              this.particles,
              this.audio
            );
            this.audio.playHitImpact(false);
            this.camera.shake(4, 0.12);
            if (!proj.piercing) proj.alive = false;
            if (res.killed) this.onEnemyKilled(enemy);
            break;
          }
        }
      } else if (this.player.state !== 'dead') {
        if (this.rectsOverlap(projRect, this.player.getRect())) {
          if (this.player.isParryActive()) {
            // Deflect magic projectile back at enemies!
            proj.owner = 'player';
            proj.vx *= -1.45;
            proj.vy *= -1.45;
            proj.damage = Math.round(proj.damage * 1.6);
            proj.color = '#fde047';
            this.audio.playParryClang();
            this.hitstopTimer = 0.05;
          } else if (!this.player.isInvulnerable()) {
            const dmg = this.player.takeDamage(proj.damage, Math.sign(proj.vx || 1) * 170, -90);
            if (dmg > 0) {
              this.audio.playHitImpact(false);
              this.camera.shake(7, 0.18);
            }
            proj.alive = false;
          }
        }
      }
    }

    // Enemy melee hitboxes -> Player
    for (const enemy of this.enemies) {
      const eHit = enemy.activeHitbox;
      if (!eHit || eHit.hitIds.has('player') || this.player.state === 'dead') continue;

      if (this.rectsOverlap(eHit.rect, this.player.getRect())) {
        if (eHit.isParryable && this.player.isParryActive()) {
          eHit.hitIds.add('player');
          enemy.onParried(this.audio, this.particles);
          this.camera.shake(10, 0.22);
          this.hitstopTimer = 0.095;
          this.player.stamina = Math.min(this.player.maxStamina, this.player.stamina + 20);
        } else if (!this.player.isInvulnerable()) {
          eHit.hitIds.add('player');
          const dmg = this.player.takeDamage(eHit.damage, eHit.knockbackX, eHit.knockbackY);
          if (dmg > 0) {
            this.audio.playHitImpact(true);
            this.camera.shake(8, 0.2);
            this.hitstopTimer = 0.045;
          }
        }
      }
    }
  }

  private onEnemyKilled(enemy: Enemy): void {
    this.player.souls += enemy.archetype.soulReward;
    if (enemy.archetype.isBoss) {
      if (!this.saveData.defeatedBosses.includes(enemy.id)) {
        this.saveData.defeatedBosses.push(enemy.id);
      }
      this.world.bossArenaLocked = false;
      this.audio.playBonfireKindle();
      this.showBanner('HEIR OF ASH FELLED', `${enemy.archetype.name} Vanquished (+${enemy.archetype.soulReward} Souls)`, 'victory', 4.5);
    }
    this.saveProgress();
  }

  private onPlayerDied(): void {
    this.showBanner('ASHES FALLEN', 'Your Soul Essence awaits at the site of your fall', 'death', 2.4);
    if (this.player.souls > 0) {
      // Safe ground placement for dropped soul orb even if player fell in a pit
      const safeX = Math.max(120, Math.min(4100, this.player.x + this.player.w * 0.5));
      const safeY = Math.min(GROUND_Y - 26, this.player.y + this.player.h * 0.4);
      this.droppedSouls = {
        amount: this.player.souls,
        x: safeX,
        y: safeY,
        zoneId: 'ashen_kingdom',
      };
      this.player.souls = 0;
    } else {
      // Dying again before reclaiming erases the previous dropped orb (authentic Soulslike rule!)
      this.droppedSouls = null;
    }
    this.saveProgress();
  }

  private respawnAtBonfire(): void {
    this.deathTimer = 0;
    this.world.bossArenaLocked = false;
    this.projectiles = [];
    this.placePlayerAtBonfire(this.saveData.lastBonfireId);

    for (const e of this.enemies) {
      if (!e.archetype.isBoss || !this.saveData.defeatedBosses.includes(e.id)) {
        e.respawn();
      }
    }
    this.saveProgress();
  }

  public saveProgress(): void {
    this.saveData.souls = this.player.souls;
    this.saveData.level = this.player.level;
    this.saveData.attributes = { ...this.player.attributes };
    this.saveData.droppedSouls = this.droppedSouls;
    void persistSaveData(this.saveData);
  }

  private findNearestAliveEnemy(): Enemy | undefined {
    const pc = this.player.getCenter();
    let best: Enemy | undefined;
    let bestDist = Infinity;
    for (const e of this.enemies) {
      if (!e.isAlive) continue;
      const ec = e.getCenter();
      const d = Math.hypot(ec.x - pc.x, ec.y - pc.y);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  private showBanner(
    title: string,
    subtitle: string,
    kind: NonNullable<HudStateSnapshot['bannerMessage']>['kind'],
    duration: number
  ): void {
    this.bannerMessage = { title, subtitle, kind };
    this.bannerTimer = duration;
  }

  private rectsOverlap(a: Rect, b: Rect): boolean {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  public getHudSnapshot(): HudStateSnapshot {
    const boss = this.getBoss();
    const pCenter = this.player.getCenter();
    const bossCenter = boss?.getCenter();
    const bossDist = bossCenter ? Math.abs(pCenter.x - bossCenter.x) : 0;

    let nearbyPrompt: string | null = null;
    if (this.nearbyBonfireId && !this.bonfireMenuOpen) {
      nearbyPrompt = '[E] Rest at Ashen Shrine';
    }

    return {
      hp: Math.ceil(this.player.hp),
      maxHp: this.player.maxHp,
      stamina: Math.round(this.player.stamina),
      maxStamina: this.player.maxStamina,
      mana: Math.round(this.player.mana),
      maxMana: this.player.maxMana,
      souls: this.player.souls,
      level: this.player.level,
      attributes: { ...this.player.attributes },
      flaskCharges: this.player.flaskCharges,
      selectedSpell: this.player.selectedSpell,
      aegisActive: this.player.aegisWardTimer > 0,
      boss: {
        active: Boolean(boss && boss.isAlive && boss.arenaActivated),
        name: boss?.archetype.name ?? '',
        title: boss?.archetype.title ?? '',
        hp: boss ? Math.ceil(boss.hp) : 0,
        maxHp: boss?.maxHp ?? 1,
        phase: boss?.bossAI?.phase ?? 1,
        defeated: Boolean(boss && !boss.isAlive),
        telemetry: boss?.bossAI ? boss.bossAI.getSnapshot(bossDist) : null,
      },
      nearbyPrompt,
      loreBanner: this.activeLore,
      bonfireMenuOpen: this.bonfireMenuOpen,
      bannerMessage: this.bannerMessage,
      showAiTelemetry: this.showAiTelemetry,
      showTuningPanel: this.showTuningPanel,
      playTimeSeconds: this.saveData.playTimeSeconds,
    };
  }

  public render(ctx: CanvasRenderingContext2D, viewW: number, viewH: number): void {
    const camX = this.camera.x + this.camera.shakeOffsetX;
    const camY = this.camera.y + this.camera.shakeOffsetY;

    this.world.renderBackground(ctx, camX, camY, viewW, viewH);
    this.world.renderForeground(ctx, camX, camY, this.droppedSouls, this.saveData.lastBonfireId);

    for (const enemy of this.enemies) {
      enemy.render(ctx, camX, camY);
    }

    this.player.render(ctx, camX, camY);

    for (const proj of this.projectiles) {
      proj.render(ctx, camX, camY);
    }

    this.particles.render(ctx, camX, camY);

    if (TUNING_CONFIG.showHitboxes) {
      this.renderDebugHitboxes(ctx, camX, camY);
    }
  }

  private renderDebugHitboxes(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    ctx.save();
    ctx.lineWidth = 1.5;

    // Player hurtbox (green, cyan when i-frames active)
    const pr = this.player.getRect();
    ctx.strokeStyle = this.player.isInvulnerable() ? '#22d3ee' : '#4ade80';
    ctx.strokeRect(pr.x - camX, pr.y - camY, pr.w, pr.h);

    if (this.player.activeHitbox) {
      const hr = this.player.activeHitbox.rect;
      ctx.strokeStyle = '#facc15';
      ctx.strokeRect(hr.x - camX, hr.y - camY, hr.w, hr.h);
    }

    for (const e of this.enemies) {
      if (!e.isAlive) continue;
      const er = e.getRect();
      ctx.strokeStyle = '#f87171';
      ctx.strokeRect(er.x - camX, er.y - camY, er.w, er.h);
      if (e.activeHitbox) {
        const eh = e.activeHitbox.rect;
        ctx.strokeStyle = e.activeHitbox.isParryable ? '#fbbf24' : '#ef4444';
        ctx.strokeRect(eh.x - camX, eh.y - camY, eh.w, eh.h);
      }
    }

    ctx.restore();
  }
}
