import { ENEMY_ARCHETYPES } from '../data/enemies';
import { PLAYER_CONFIG } from '../data/playerConfig';
import { AudioEngine } from '../engine/AudioEngine';
import {
  EnemyArchetype,
  EnemySpawnDef,
  EnemyState,
  Facing,
  Hitbox,
  Rect,
} from '../engine/types';
import { AdaptiveBossAI, BossMoveSpec } from './BossAI';
import { ParticleSystem } from './ParticleSystem';
import { Projectile } from './Projectile';

export class Enemy {
  public readonly id: string;
  public readonly archetype: EnemyArchetype;
  public readonly spawn: EnemySpawnDef;
  public x: number;
  public y: number;
  public vx = 0;
  public vy = 0;
  public readonly w: number;
  public readonly h: number;
  public facing: Facing = -1;
  public onGround = false;

  public hp: number;
  public maxHp: number;
  public poise: number;
  public maxPoise: number;
  public state: EnemyState = 'patrol';
  public stateTimer = 0;
  public hurtFlashTimer = 0;
  public activeHitbox: Hitbox | null = null;
  public bossAI: AdaptiveBossAI | null = null;
  public activeBossMove: BossMoveSpec | null = null;
  public arenaActivated = false;

  private patrolDir: Facing = 1;
  private attackCooldown = 0;
  private attackDidFire = false;
  private animTime = 0;
  private hitIds = new Set<string>();
  private sampleTimer = 0;

  constructor(spawn: EnemySpawnDef) {
    this.id = spawn.id;
    this.spawn = spawn;
    this.archetype = ENEMY_ARCHETYPES[spawn.archetype];
    this.w = this.archetype.width;
    this.h = this.archetype.height;
    this.x = spawn.x;
    this.y = spawn.y - this.h;
    this.hp = this.archetype.maxHp;
    this.maxHp = this.archetype.maxHp;
    this.poise = this.archetype.maxPoise;
    this.maxPoise = this.archetype.maxPoise;

    if (this.archetype.isBoss) {
      this.bossAI = new AdaptiveBossAI();
      this.state = 'idle';
    }
  }

  public get isAlive(): boolean {
    return this.state !== 'dead';
  }

  public getRect(): Rect {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  public getCenter(): { x: number; y: number } {
    return { x: this.x + this.w * 0.5, y: this.y + this.h * 0.5 };
  }

  public respawn(): void {
    this.x = this.spawn.x;
    this.y = this.spawn.y - this.h;
    this.vx = 0;
    this.vy = 0;
    this.hp = this.maxHp;
    this.poise = this.maxPoise;
    this.state = this.archetype.isBoss ? 'idle' : 'patrol';
    this.stateTimer = 0;
    this.attackCooldown = 0;
    this.activeHitbox = null;
    this.activeBossMove = null;
    this.arenaActivated = false;
    this.bossAI?.reset();
  }

  public takeDamage(
    damage: number,
    poiseDamage: number,
    knockbackX: number,
    knockbackY: number,
    particles: ParticleSystem,
    audio: AudioEngine
  ): { killed: boolean; staggered: boolean } {
    if (!this.isAlive) return { killed: false, staggered: false };

    const multiplier = this.state === 'staggered' ? 1.45 : 1.0;
    const finalDmg = Math.max(1, Math.round(damage * multiplier));
    this.hp = Math.max(0, this.hp - finalDmg);
    this.poise -= poiseDamage;
    this.hurtFlashTimer = 0.16;

    const c = this.getCenter();
    particles.emit(c.x, c.y, 12, {
      speedMin: 60,
      speedMax: 210,
      color: '#fb923c',
      gravity: 340,
      additive: true,
    });

    let staggered = false;
    if (this.hp <= 0) {
      this.state = 'dead';
      this.activeHitbox = null;
      this.vx = knockbackX * 0.4;
      this.vy = -120;
      particles.emit(c.x, c.y, 32, {
        speedMin: 50,
        speedMax: 240,
        color: this.archetype.accentColor,
        gravity: -40,
        additive: true,
      });
      return { killed: true, staggered: false };
    }

    if (this.poise <= 0) {
      this.poise = this.maxPoise;
      this.state = 'staggered';
      this.stateTimer = 0;
      this.activeHitbox = null;
      this.vx = knockbackX * (this.archetype.isBoss ? 0.3 : 0.7);
      this.vy = knockbackY * 0.4;
      staggered = true;
      audio.playHitImpact(true);
    } else if (!this.archetype.isBoss && this.state !== 'windup' && this.state !== 'attack') {
      this.vx = knockbackX * 0.65;
    }

    return { killed: false, staggered };
  }

  public onParried(audio: AudioEngine, particles: ParticleSystem): void {
    this.state = 'staggered';
    this.stateTimer = 0;
    this.activeHitbox = null;
    this.poise = this.maxPoise;
    this.vx = -this.facing * 140;
    audio.playParryClang();
    const c = this.getCenter();
    particles.emit(c.x, c.y - 8, 28, {
      speedMin: 90,
      speedMax: 280,
      color: '#fde047',
      gravity: 160,
      additive: true,
    });
  }

  public update(
    dt: number,
    playerCenter: { x: number; y: number },
    playerAlive: boolean,
    audio: AudioEngine,
    particles: ParticleSystem,
    projectiles: Projectile[]
  ): void {
    this.animTime += dt;
    if (this.hurtFlashTimer > 0) this.hurtFlashTimer -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    this.activeHitbox = null;

    if (this.state === 'dead') {
      this.vx *= 0.85;
      this.vy = Math.min(PLAYER_CONFIG.maxFallSpeed, this.vy + PLAYER_CONFIG.gravity * dt);
      return;
    }

    const myCenter = this.getCenter();
    const dx = playerCenter.x - myCenter.x;
    const dy = playerCenter.y - myCenter.y;
    const dist = Math.hypot(dx, dy);

    if (this.bossAI && this.arenaActivated) {
      this.bossAI.updateCooldowns(dt);
      this.sampleTimer += dt;
      if (this.sampleTimer >= 0.25) {
        this.sampleTimer = 0;
        this.bossAI.recordDistanceSample(Math.abs(dx));
      }
      if (this.bossAI.evaluatePhase(this.hp / this.maxHp)) {
        audio.playBossPhaseRoar();
        particles.emit(myCenter.x, myCenter.y, 45, {
          speedMin: 90,
          speedMax: 320,
          color: '#ef4444',
          gravity: -60,
          additive: true,
        });
      }
    }

    this.stateTimer += dt;

    switch (this.state) {
      case 'idle': {
        this.vx *= 0.8;
        if (playerAlive && (!this.archetype.isBoss || this.arenaActivated) && dist <= this.archetype.aggroRange) {
          this.state = 'chase';
          this.stateTimer = 0;
        }
        break;
      }

      case 'patrol': {
        this.vx = this.patrolDir * this.archetype.moveSpeed * 0.52;
        this.facing = this.patrolDir;
        if (this.x <= this.spawn.patrolMinX) this.patrolDir = 1;
        if (this.x >= this.spawn.patrolMaxX) this.patrolDir = -1;

        if (playerAlive && dist <= this.archetype.aggroRange && Math.abs(dy) < 160) {
          this.state = 'chase';
          this.stateTimer = 0;
        }
        break;
      }

      case 'chase': {
        if (!playerAlive) {
          this.state = this.archetype.isBoss ? 'idle' : 'patrol';
          this.stateTimer = 0;
          break;
        }
        this.facing = dx >= 0 ? 1 : -1;

        if (this.archetype.id === 'ash_acolyte') {
          // Ranged caster keeps ideal spacing
          if (Math.abs(dx) < 150) {
            this.vx = -this.facing * this.archetype.moveSpeed;
          } else if (Math.abs(dx) > 290) {
            this.vx = this.facing * this.archetype.moveSpeed;
          } else {
            this.vx *= 0.7;
          }
          if (this.attackCooldown <= 0 && Math.abs(dx) <= this.archetype.attackRange) {
            this.beginWindup();
          }
        } else if (this.bossAI) {
          const speedMult = this.bossAI.phase === 2 ? 1.24 : 1.0;
          this.vx = this.facing * this.archetype.moveSpeed * speedMult;
          if (this.attackCooldown <= 0 && Math.abs(dx) <= 360) {
            this.activeBossMove = this.bossAI.selectNextMove(Math.abs(dx));
            this.beginWindup();
          }
        } else {
          this.vx = this.facing * this.archetype.moveSpeed;
          if (this.attackCooldown <= 0 && Math.abs(dx) <= this.archetype.attackRange && Math.abs(dy) < 85) {
            this.beginWindup();
          } else if (dist > this.archetype.aggroRange * 1.45) {
            this.state = 'patrol';
            this.stateTimer = 0;
          }
        }
        break;
      }

      case 'windup': {
        this.vx *= 0.78;
        const windupTime = this.getWindupDuration();
        if (this.stateTimer >= windupTime) {
          this.state = 'attack';
          this.stateTimer = 0;
          this.attackDidFire = false;
          this.hitIds = new Set();
          this.onEnterAttack(audio);
        }
        break;
      }

      case 'attack': {
        this.handleAttackState(particles, projectiles, playerCenter);
        break;
      }

      case 'recover': {
        this.vx *= 0.8;
        const recoverDur = this.activeBossMove?.recovery ?? (this.archetype.id === 'obsidian_sentinel' ? 0.65 : 0.45);
        if (this.stateTimer >= recoverDur) {
          this.attackCooldown = this.bossAI ? (this.bossAI.phase === 2 ? 0.35 : 0.58) : 0.7;
          this.activeBossMove = null;
          this.state = 'chase';
          this.stateTimer = 0;
        }
        break;
      }

      case 'staggered': {
        this.vx *= 0.84;
        const staggerTime = this.archetype.isBoss ? 1.25 : 1.1;
        if (this.stateTimer >= staggerTime) {
          this.state = 'chase';
          this.stateTimer = 0;
        }
        break;
      }
    }

    this.vy = Math.min(PLAYER_CONFIG.maxFallSpeed, this.vy + PLAYER_CONFIG.gravity * dt);
  }

  private beginWindup(): void {
    this.state = 'windup';
    this.stateTimer = 0;
  }

  private getWindupDuration(): number {
    if (this.activeBossMove) return this.activeBossMove.windup;
    switch (this.archetype.id) {
      case 'hollow_swordsman':
        return 0.42;
      case 'ash_acolyte':
        return 0.52;
      case 'obsidian_sentinel':
        return 0.62;
      case 'boss_vaelor':
        return 0.5;
    }
  }

  private onEnterAttack(audio: AudioEngine): void {
    if (this.activeBossMove) {
      this.vx = this.facing * this.activeBossMove.lungeSpeed;
      if (this.activeBossMove.id === 'abyssal_orb_volley') {
        audio.playSpellCast();
      } else {
        audio.playSwordSwing(true);
      }
    } else if (this.archetype.id === 'ash_acolyte') {
      audio.playSpellCast();
    } else {
      this.vx = this.facing * (this.archetype.id === 'obsidian_sentinel' ? 190 : 140);
      audio.playSwordSwing(this.archetype.id === 'obsidian_sentinel');
    }
  }

  private handleAttackState(
    particles: ParticleSystem,
    projectiles: Projectile[],
    playerCenter: { x: number; y: number }
  ): void {
    const c = this.getCenter();

    if (this.archetype.id === 'ash_acolyte') {
      this.vx *= 0.8;
      if (!this.attackDidFire) {
        this.attackDidFire = true;
        const angle = Math.atan2(playerCenter.y - c.y, playerCenter.x - c.x);
        projectiles.push(
          new Projectile({
            x: c.x + this.facing * 18,
            y: c.y - 6,
            vx: Math.cos(angle) * 320,
            vy: Math.sin(angle) * 320,
            radius: 9,
            damage: 20,
            poiseDamage: 15,
            owner: 'enemy',
            color: '#38bdf8',
            glowColor: '#bae6fd',
            life: 2.0,
            kind: 'bolt',
          })
        );
      }
      if (this.stateTimer >= 0.22) {
        this.state = 'recover';
        this.stateTimer = 0;
      }
      return;
    }

    if (this.activeBossMove) {
      const m = this.activeBossMove;
      this.vx *= 0.92;

      if (m.id === 'abyssal_orb_volley') {
        if (!this.attackDidFire) {
          this.attackDidFire = true;
          const count = this.bossAI?.phase === 2 ? 4 : 3;
          for (let i = 0; i < count; i++) {
            const spread = (i - (count - 1) / 2) * 0.22;
            const baseAngle = Math.atan2(playerCenter.y - c.y, playerCenter.x - c.x);
            projectiles.push(
              new Projectile({
                x: c.x + this.facing * 24,
                y: c.y - 14,
                vx: Math.cos(baseAngle + spread) * 380,
                vy: Math.sin(baseAngle + spread) * 380,
                radius: 12,
                damage: m.damage,
                poiseDamage: m.poiseDamage,
                owner: 'enemy',
                color: '#ef4444',
                glowColor: '#fca5a5',
                life: 2.1,
                kind: 'abyssal_wave',
              })
            );
          }
        }
      } else if (m.id === 'ember_eruption') {
        if (!this.attackDidFire) {
          this.attackDidFire = true;
          particles.emit(c.x, this.y + this.h - 6, 36, {
            speedMin: 120,
            speedMax: 340,
            angleMin: -Math.PI,
            angleMax: 0,
            color: '#f97316',
            gravity: 300,
            additive: true,
          });
        }
        this.activeHitbox = {
          rect: { x: c.x - m.range * 0.65, y: this.y - 16, w: m.range * 1.3, h: this.h + 24 },
          damage: m.damage,
          poiseDamage: m.poiseDamage,
          knockbackX: Math.sign(playerCenter.x - c.x || 1) * 310,
          knockbackY: -220,
          source: 'enemy',
          isParryable: m.isParryable,
          isMagic: true,
          hitIds: this.hitIds,
        };
      } else if (m.id === 'backstep_whirlwind') {
        this.activeHitbox = {
          rect: { x: c.x - m.range * 0.55, y: this.y + 8, w: m.range * 1.1, h: this.h - 8 },
          damage: m.damage,
          poiseDamage: m.poiseDamage,
          knockbackX: Math.sign(playerCenter.x - c.x || 1) * 240,
          knockbackY: -120,
          source: 'enemy',
          isParryable: m.isParryable,
          isMagic: false,
          hitIds: this.hitIds,
        };
      } else {
        const hitX = this.facing === 1 ? this.x + this.w * 0.4 : this.x + this.w * 0.6 - m.range;
        this.activeHitbox = {
          rect: { x: hitX, y: this.y + 8, w: m.range, h: this.h - 10 },
          damage: m.damage,
          poiseDamage: m.poiseDamage,
          knockbackX: this.facing * 240,
          knockbackY: -110,
          source: 'enemy',
          isParryable: m.isParryable,
          isMagic: false,
          hitIds: this.hitIds,
        };
      }

      if (this.stateTimer >= m.active) {
        this.state = 'recover';
        this.stateTimer = 0;
      }
      return;
    }

    // Standard melee enemies
    this.vx *= 0.88;
    const activeDur = this.archetype.id === 'obsidian_sentinel' ? 0.22 : 0.16;
    const range = this.archetype.attackRange + 14;
    const hitX = this.facing === 1 ? this.x + this.w * 0.5 : this.x + this.w * 0.5 - range;
    this.activeHitbox = {
      rect: { x: hitX, y: this.y + 10, w: range, h: this.h - 14 },
      damage: this.archetype.id === 'obsidian_sentinel' ? 32 : 18,
      poiseDamage: 20,
      knockbackX: this.facing * 210,
      knockbackY: -90,
      source: 'enemy',
      isParryable: true,
      isMagic: false,
      hitIds: this.hitIds,
    };

    if (this.stateTimer >= activeDur) {
      this.state = 'recover';
      this.stateTimer = 0;
    }
  }

  public render(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    if (this.state === 'dead') return;

    const sx = this.x - camX;
    const sy = this.y - camY;
    const cx = sx + this.w * 0.5;

    ctx.save();
    ctx.translate(cx, sy + this.h);
    ctx.scale(this.facing, 1);

    const isBoss = this.archetype.isBoss;
    const isPhase2 = this.bossAI?.phase === 2;

    // Stagger indicator ring
    if (this.state === 'staggered') {
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -this.h - 12, 8 + Math.sin(this.animTime * 16) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Phase 2 Boss fiery aura
    if (isBoss && isPhase2) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
      ctx.beginPath();
      ctx.arc(0, -this.h * 0.5, 58 + Math.sin(this.animTime * 12) * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body silhouette
    const bodyColor = this.hurtFlashTimer > 0 ? '#fca5a5' : this.archetype.color;
    ctx.fillStyle = bodyColor;
    ctx.fillRect(-this.w * 0.38, -this.h * 0.78, this.w * 0.76, this.h * 0.78);

    // Shoulder / Cloak armor for Boss or Sentinel
    if (isBoss || this.archetype.id === 'obsidian_sentinel') {
      ctx.fillStyle = isPhase2 ? '#7f1d1d' : '#1c1917';
      ctx.fillRect(-this.w * 0.52, -this.h * 0.80, this.w * 1.04, this.h * 0.24);
    }

    // Head / Crown
    ctx.fillStyle = this.hurtFlashTimer > 0 ? '#fecaca' : '#292524';
    ctx.fillRect(-this.w * 0.28, -this.h, this.w * 0.56, this.h * 0.24);

    // Glowing Eye
    ctx.fillStyle = isPhase2 ? '#fef08a' : this.archetype.accentColor;
    ctx.fillRect(2, -this.h * 0.89, 7, 3);

    // Weapon & Windup Telegraph Glint (critical for fair Soulslike parries!)
    let weaponAngle = -0.3;
    if (this.state === 'windup') {
      weaponAngle = -2.0;
      const windupPct = Math.min(1, this.stateTimer / this.getWindupDuration());
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const parryable = this.activeBossMove ? this.activeBossMove.isParryable : this.archetype.id !== 'ash_acolyte';
      ctx.fillStyle = parryable ? 'rgba(250, 204, 21, 0.85)' : 'rgba(239, 68, 68, 0.9)';
      ctx.beginPath();
      ctx.arc(10, -this.h * 0.65, 6 + windupPct * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (this.state === 'attack') {
      weaponAngle = 0.65;
    }

    if (this.archetype.id !== 'ash_acolyte') {
      ctx.save();
      ctx.translate(6, -this.h * 0.55);
      ctx.rotate(weaponAngle);
      ctx.fillStyle = isPhase2 ? '#fb923c' : '#d6d3d1';
      ctx.fillRect(0, -3, isBoss ? 68 : 42, isBoss ? 7 : 4.5);
      ctx.restore();
    }

    ctx.restore();

    // Non-boss floating HP bar when damaged
    if (!isBoss && this.hp < this.maxHp) {
      const barW = 42;
      const barX = cx - barW * 0.5;
      const barY = sy - 12;
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(barX - 1, barY - 1, barW + 2, 6);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(barX, barY, barW * (this.hp / this.maxHp), 4);
    }
  }
}
