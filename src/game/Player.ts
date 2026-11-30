import { computeDerivedStats, PLAYER_CONFIG } from '../data/playerConfig';
import { SPELLS, SPELL_ORDER } from '../data/spells';
import { TUNING_CONFIG } from '../data/tuningConfig';
import { AudioEngine } from '../engine/AudioEngine';
import { InputManager } from '../engine/InputManager';
import {
  Facing,
  Hitbox,
  PlayerAttributes,
  PlayerState,
  Rect,
  SpellId,
} from '../engine/types';
import { ParticleSystem } from './ParticleSystem';
import { Projectile } from './Projectile';

export class Player {
  public x = 220;
  public y = 680;
  public vx = 0;
  public vy = 0;
  public readonly w: number = PLAYER_CONFIG.width;
  public readonly h: number = PLAYER_CONFIG.height;
  public facing: Facing = 1;
  public onGround = false;
  public dropThroughTimer = 0;
  private coyoteTimer = 0;

  public state: PlayerState = 'idle';
  public stateTimer = 0;
  private animTime = 0;

  public attributes: PlayerAttributes;
  public level = 1;
  public souls = 0;

  public hp = 100;
  public maxHp = 100;
  public stamina = 90;
  public maxStamina = 90;
  public staminaRegen: number = PLAYER_CONFIG.staminaRegenPerSec;
  private staminaRegenDelayTimer = 0;

  public mana = 60;
  public maxMana = 60;
  public baseSwordDamage = 24;
  public spellPower = 28;

  public flaskCharges: number = PLAYER_CONFIG.flask.maxCharges;
  public selectedSpellIndex = 0;
  private spellCooldowns = new Map<SpellId, number>();
  private spellCastFired = false;
  private healApplied = false;

  public aegisWardTimer = 0;
  public hurtFlashTimer = 0;
  public activeHitbox: Hitbox | null = null;
  private currentAttackHitIds = new Set<string>();
  private comboQueued = false;

  // Callbacks/Events for telemetry & audio
  public onDodgeEvent?: (directionRelativeToBoss: 'toward' | 'away') => void;
  public onSpellCastEvent?: () => void;
  public onParryAttemptEvent?: () => void;
  public onAttackEvent?: (kind: 'light' | 'heavy') => void;

  constructor(attributes: PlayerAttributes, level = 1, souls = 0) {
    this.attributes = { ...attributes };
    this.level = level;
    this.souls = souls;
    this.recomputeStats(true);
  }

  public recomputeStats(refillVitals = false): void {
    const derived = computeDerivedStats(this.attributes);
    this.maxHp = derived.maxHp;
    this.maxStamina = derived.maxStamina;
    this.staminaRegen = derived.staminaRegen + (TUNING_CONFIG.staminaRegenPerSec - PLAYER_CONFIG.staminaRegenPerSec);
    this.maxMana = derived.maxMana;
    this.baseSwordDamage = derived.baseSwordDamage;
    this.spellPower = derived.spellPower;

    if (refillVitals) {
      this.hp = this.maxHp;
      this.stamina = this.maxStamina;
      this.mana = this.maxMana;
      this.flaskCharges = PLAYER_CONFIG.flask.maxCharges;
    } else {
      this.hp = Math.min(this.hp, this.maxHp);
      this.stamina = Math.min(this.stamina, this.maxStamina);
      this.mana = Math.min(this.mana, this.maxMana);
    }
  }

  public get selectedSpell(): SpellId {
    return SPELL_ORDER[this.selectedSpellIndex];
  }

  public getRect(): Rect {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  public getCenter(): { x: number; y: number } {
    return { x: this.x + this.w * 0.5, y: this.y + this.h * 0.5 };
  }

  public isInvulnerable(): boolean {
    if (this.state === 'dead') return true;
    if (this.state === 'roll') {
      return (
        this.stateTimer >= PLAYER_CONFIG.rollIFramesStart &&
        this.stateTimer <= TUNING_CONFIG.rollIFramesEnd
      );
    }
    return false;
  }

  public isParryActive(): boolean {
    return (
      this.state === 'parry' &&
      this.stateTimer >= PLAYER_CONFIG.parry.activeStart &&
      this.stateTimer <= PLAYER_CONFIG.parry.activeEnd
    );
  }

  public spendStamina(amount: number): boolean {
    if (this.stamina <= 0) return false;
    this.stamina = Math.max(0, this.stamina - amount);
    this.staminaRegenDelayTimer = PLAYER_CONFIG.staminaRegenDelay;
    return true;
  }

  public update(
    dt: number,
    input: InputManager,
    audio: AudioEngine,
    particles: ParticleSystem,
    projectiles: Projectile[],
    nearestEnemyCenter?: { x: number; y: number }
  ): void {
    this.animTime += dt;
    if (this.hurtFlashTimer > 0) this.hurtFlashTimer -= dt;
    if (this.dropThroughTimer > 0) this.dropThroughTimer -= dt;
    if (this.aegisWardTimer > 0) this.aegisWardTimer -= dt;

    for (const [spellId, cd] of this.spellCooldowns.entries()) {
      if (cd > 0) this.spellCooldowns.set(spellId, Math.max(0, cd - dt));
    }

    if (this.state === 'dead') {
      this.vx *= 0.85;
      this.vy = Math.min(PLAYER_CONFIG.maxFallSpeed, this.vy + TUNING_CONFIG.gravity * dt);
      return;
    }

    if (input.consumeBuffered('nextSpell')) {
      this.selectedSpellIndex = (this.selectedSpellIndex + 1) % SPELL_ORDER.length;
    }

    if (this.onGround) {
      this.coyoteTimer = 0.1;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    // Stamina & Mana passive regeneration
    const liveStaminaRegen =
      this.staminaRegen + (TUNING_CONFIG.staminaRegenPerSec - PLAYER_CONFIG.staminaRegenPerSec);
    if (this.staminaRegenDelayTimer > 0) {
      this.staminaRegenDelayTimer -= dt;
    } else if (this.state === 'idle' || this.state === 'run' || this.state === 'jump' || this.state === 'fall') {
      this.stamina = Math.min(this.maxStamina, this.stamina + liveStaminaRegen * dt);
    }
    this.mana = Math.min(this.maxMana, this.mana + PLAYER_CONFIG.manaRegenPerSec * dt);

    this.stateTimer += dt;
    this.activeHitbox = null;

    const moveAxis = input.getHorizontalAxis();

    switch (this.state) {
      case 'idle':
      case 'run':
      case 'jump':
      case 'fall': {
        this.vx = moveAxis * TUNING_CONFIG.moveSpeed;
        if (moveAxis !== 0) {
          this.facing = moveAxis > 0 ? 1 : -1;
        }

        if (this.onGround && input.isDropDownHeld() && input.consumeBuffered('jump')) {
          this.dropThroughTimer = 0.22;
          this.onGround = false;
        } else if (this.coyoteTimer > 0 && input.consumeBuffered('jump')) {
          this.vy = TUNING_CONFIG.jumpVelocity;
          this.onGround = false;
          this.coyoteTimer = 0;
          this.enterState('jump');
        }

        if (input.consumeBuffered('roll') && this.spendStamina(PLAYER_CONFIG.rollStaminaCost)) {
          this.startRoll(moveAxis, nearestEnemyCenter);
        } else if (input.consumeBuffered('parry') && this.spendStamina(PLAYER_CONFIG.parry.staminaCost)) {
          this.enterState('parry');
          this.onParryAttemptEvent?.();
        } else if (input.consumeBuffered('heal') && this.flaskCharges > 0 && this.hp < this.maxHp) {
          this.flaskCharges -= 1;
          this.healApplied = false;
          this.enterState('heal');
        } else if (input.consumeBuffered('castSpell') && this.canCastSelectedSpell()) {
          this.startSpellCast(audio);
        } else if (input.consumeBuffered('heavyAttack') && this.spendStamina(PLAYER_CONFIG.heavyAttack.staminaCost)) {
          this.startAttack('attack_heavy', audio, true);
        } else if (input.consumeBuffered('lightAttack') && this.spendStamina(PLAYER_CONFIG.lightAttack1.staminaCost)) {
          this.startAttack('attack_light_1', audio, false);
        } else {
          if (!this.onGround) {
            this.state = this.vy < 0 ? 'jump' : 'fall';
          } else {
            this.state = Math.abs(this.vx) > 15 ? 'run' : 'idle';
          }
        }
        break;
      }

      case 'roll': {
        this.vx = this.facing * TUNING_CONFIG.rollSpeed;
        if (Math.random() < 0.45) {
          particles.emit(this.x + this.w * 0.5, this.y + this.h - 4, 1, {
            speedMin: 15,
            speedMax: 45,
            sizeMin: 2,
            sizeMax: 4,
            lifeMin: 0.15,
            lifeMax: 0.3,
            color: '#9ca3af',
            gravity: -30,
          });
        }
        if (this.stateTimer >= PLAYER_CONFIG.rollDuration) {
          this.enterState(this.onGround ? 'idle' : 'fall');
        }
        break;
      }

      case 'attack_light_1':
      case 'attack_light_2':
      case 'attack_light_3':
      case 'attack_heavy': {
        const cfg =
          this.state === 'attack_light_1'
            ? PLAYER_CONFIG.lightAttack1
            : this.state === 'attack_light_2'
            ? PLAYER_CONFIG.lightAttack2
            : this.state === 'attack_light_3'
            ? PLAYER_CONFIG.lightAttack3
            : PLAYER_CONFIG.heavyAttack;

        this.vx *= 0.84;

        // Combo queue or cancel into dodge
        if (input.consumeBuffered('roll') && this.stateTimer >= cfg.activeEnd && this.spendStamina(PLAYER_CONFIG.rollStaminaCost)) {
          this.startRoll(moveAxis, nearestEnemyCenter);
          break;
        }
        if (
          (this.state === 'attack_light_1' || this.state === 'attack_light_2') &&
          this.stateTimer >= cfg.activeStart &&
          input.consumeBuffered('lightAttack')
        ) {
          this.comboQueued = true;
        }

        if (this.stateTimer >= cfg.activeStart && this.stateTimer <= cfg.activeEnd) {
          const hitX = this.facing === 1 ? this.x + this.w - 6 : this.x - cfg.rangeX + 6;
          this.activeHitbox = {
            rect: {
              x: hitX,
              y: this.y + 8,
              w: cfg.rangeX,
              h: cfg.rangeY,
            },
            damage: Math.round(this.baseSwordDamage * cfg.damageMult * TUNING_CONFIG.swordDamageScale),
            poiseDamage: cfg.poiseDamage,
            knockbackX: this.facing * (this.state === 'attack_heavy' ? 240 : 125),
            knockbackY: this.state === 'attack_heavy' ? -150 : -55,
            source: 'player',
            isParryable: false,
            isMagic: false,
            hitIds: this.currentAttackHitIds,
          };
        }

        if (
          this.comboQueued &&
          (this.state === 'attack_light_1' || this.state === 'attack_light_2') &&
          this.stateTimer >= (this.state === 'attack_light_1' ? PLAYER_CONFIG.lightAttack1.comboWindowStart : PLAYER_CONFIG.lightAttack2.comboWindowStart)
        ) {
          const nextState = this.state === 'attack_light_1' ? 'attack_light_2' : 'attack_light_3';
          const nextCost =
            nextState === 'attack_light_2'
              ? PLAYER_CONFIG.lightAttack2.staminaCost
              : PLAYER_CONFIG.lightAttack3.staminaCost;
          if (this.spendStamina(nextCost)) {
            if (moveAxis !== 0) this.facing = moveAxis > 0 ? 1 : -1;
            this.startAttack(nextState, audio, false);
            break;
          }
        }

        if (this.stateTimer >= cfg.duration) {
          this.enterState(this.onGround ? 'idle' : 'fall');
        }
        break;
      }

      case 'parry': {
        this.vx *= 0.8;
        if (this.stateTimer >= PLAYER_CONFIG.parry.duration) {
          this.enterState(this.onGround ? 'idle' : 'fall');
        }
        break;
      }

      case 'cast_spell': {
        this.vx *= 0.82;
        const spell = SPELLS[this.selectedSpell];
        if (!this.spellCastFired && this.stateTimer >= spell.castWindup) {
          this.spellCastFired = true;
          this.spawnSpellEffect(spell.id, particles, projectiles, nearestEnemyCenter);
        }
        if (this.stateTimer >= spell.castWindup + spell.castRecovery) {
          this.enterState(this.onGround ? 'idle' : 'fall');
        }
        break;
      }

      case 'heal': {
        this.vx *= 0.72;
        if (!this.healApplied && this.stateTimer >= PLAYER_CONFIG.flask.healDuration * 0.55) {
          this.healApplied = true;
          const healAmount = Math.round(this.maxHp * PLAYER_CONFIG.flask.healFraction);
          this.hp = Math.min(this.maxHp, this.hp + healAmount);
          audio.playHealChime();
          particles.emit(this.x + this.w * 0.5, this.y + this.h * 0.5, 22, {
            speedMin: 35,
            speedMax: 120,
            angleMin: -Math.PI,
            angleMax: 0,
            color: '#f59e0b',
            gravity: -90,
            additive: true,
          });
        }
        if (this.stateTimer >= PLAYER_CONFIG.flask.healDuration) {
          this.enterState(this.onGround ? 'idle' : 'fall');
        }
        break;
      }

      case 'hurt': {
        this.vx *= 0.9;
        if (this.stateTimer >= 0.24) {
          this.enterState(this.onGround ? 'idle' : 'fall');
        }
        break;
      }
    }

    this.vy = Math.min(PLAYER_CONFIG.maxFallSpeed, this.vy + TUNING_CONFIG.gravity * dt);
  }

  private enterState(next: PlayerState): void {
    this.state = next;
    this.stateTimer = 0;
  }

  private startRoll(moveAxis: number, nearestEnemyCenter?: { x: number; y: number }): void {
    if (moveAxis !== 0) {
      this.facing = moveAxis > 0 ? 1 : -1;
    }
    this.enterState('roll');
    if (nearestEnemyCenter) {
      const towardEnemy = Math.sign(nearestEnemyCenter.x - (this.x + this.w * 0.5)) === this.facing;
      this.onDodgeEvent?.(towardEnemy ? 'toward' : 'away');
    }
  }

  private startAttack(
    state: 'attack_light_1' | 'attack_light_2' | 'attack_light_3' | 'attack_heavy',
    audio: AudioEngine,
    heavy: boolean
  ): void {
    this.enterState(state);
    this.comboQueued = false;
    this.currentAttackHitIds = new Set();
    const lunge =
      state === 'attack_light_1'
        ? PLAYER_CONFIG.lightAttack1.lungeSpeed
        : state === 'attack_light_2'
        ? PLAYER_CONFIG.lightAttack2.lungeSpeed
        : state === 'attack_light_3'
        ? PLAYER_CONFIG.lightAttack3.lungeSpeed
        : PLAYER_CONFIG.heavyAttack.lungeSpeed;
    this.vx = this.facing * lunge;
    audio.playSwordSwing(heavy);
    this.onAttackEvent?.(heavy ? 'heavy' : 'light');
  }

  private canCastSelectedSpell(): boolean {
    const spell = SPELLS[this.selectedSpell];
    const cd = this.spellCooldowns.get(spell.id) ?? 0;
    return cd <= 0 && this.mana >= spell.manaCost && this.stamina >= spell.staminaCost;
  }

  private startSpellCast(audio: AudioEngine): void {
    const spell = SPELLS[this.selectedSpell];
    this.mana -= spell.manaCost;
    this.spendStamina(spell.staminaCost);
    this.spellCooldowns.set(spell.id, spell.cooldown);
    this.spellCastFired = false;
    this.enterState('cast_spell');
    audio.playSpellCast();
    this.onSpellCastEvent?.();
  }

  private spawnSpellEffect(
    spellId: SpellId,
    particles: ParticleSystem,
    projectiles: Projectile[],
    nearestEnemyCenter?: { x: number; y: number }
  ): void {
    const spell = SPELLS[spellId];
    const cx = this.x + this.w * 0.5 + this.facing * 24;
    const cy = this.y + this.h * 0.44;
    const damage = Math.round(this.spellPower * spell.damageMultiplier * TUNING_CONFIG.spellDamageScale);

    if (spellId === 'ember_bolt') {
      projectiles.push(
        new Projectile({
          x: cx,
          y: cy,
          vx: this.facing * 590,
          vy: 0,
          radius: 10,
          damage,
          poiseDamage: spell.poiseDamage,
          owner: 'player',
          color: spell.color,
          glowColor: spell.glowColor,
          life: 1.5,
          kind: 'bolt',
        })
      );
    } else if (spellId === 'arcane_crescent') {
      projectiles.push(
        new Projectile({
          x: cx,
          y: cy,
          vx: this.facing * 480,
          vy: 0,
          radius: 24,
          damage,
          poiseDamage: spell.poiseDamage,
          owner: 'player',
          color: spell.color,
          glowColor: spell.glowColor,
          life: 1.1,
          kind: 'crescent',
          piercing: true,
          facing: this.facing,
        })
      );
    } else if (spellId === 'aegis_ward') {
      this.aegisWardTimer = 4.5;
      this.activeHitbox = {
        rect: { x: this.x - 36, y: this.y - 16, w: this.w + 72, h: this.h + 32 },
        damage,
        poiseDamage: spell.poiseDamage,
        knockbackX: 210,
        knockbackY: -120,
        source: 'player',
        isParryable: false,
        isMagic: true,
        hitIds: new Set(),
      };
      particles.emit(this.x + this.w * 0.5, this.y + this.h * 0.5, 28, {
        speedMin: 70,
        speedMax: 210,
        color: spell.glowColor,
        gravity: 0,
        additive: true,
      });
    } else if (spellId === 'soul_tempest') {
      const offsets = [-22, 0, 22];
      offsets.forEach((oy, idx) => {
        const aimAngle = nearestEnemyCenter
          ? Math.atan2(nearestEnemyCenter.y - (cy + oy), nearestEnemyCenter.x - cx)
          : this.facing === 1
          ? 0
          : Math.PI;
        const spread = (idx - 1) * 0.24;
        projectiles.push(
          new Projectile({
            x: cx,
            y: cy + oy,
            vx: Math.cos(aimAngle + spread) * 340,
            vy: Math.sin(aimAngle + spread) * 340,
            radius: 11,
            damage: Math.round(damage * 0.45),
            poiseDamage: Math.round(spell.poiseDamage * 0.45),
            owner: 'player',
            color: spell.color,
            glowColor: spell.glowColor,
            life: 2.2,
            kind: 'homing_ember',
          })
        );
      });
    }
  }

  public takeDamage(rawDamage: number, knockbackX: number, knockbackY: number): number {
    if (this.isInvulnerable() || this.state === 'dead') return 0;

    const mitigation = this.aegisWardTimer > 0 ? 0.45 : 1.0;
    const finalDamage = Math.max(1, Math.round(rawDamage * mitigation));
    this.hp = Math.max(0, this.hp - finalDamage);
    this.hurtFlashTimer = 0.2;
    this.vx = knockbackX;
    this.vy = knockbackY;

    if (this.hp <= 0) {
      this.enterState('dead');
    } else {
      this.enterState('hurt');
    }
    return finalDamage;
  }

  public render(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    const sx = this.x - camX;
    const sy = this.y - camY;
    const cx = sx + this.w * 0.5;
    const cy = sy + this.h * 0.5;

    ctx.save();

    // Soul Aegis Ward aura
    if (this.aegisWardTimer > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(246, 173, 85, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 38 + Math.sin(this.animTime * 8) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Roll translucency / i-frame ghost shimmer
    if (this.state === 'roll') {
      ctx.globalAlpha = this.isInvulnerable() ? 0.52 : 0.85;
    }

    ctx.translate(cx, sy + this.h);
    ctx.scale(this.facing, 1);

    const bob = this.state === 'run' ? Math.sin(this.animTime * 15) * 3 : Math.sin(this.animTime * 3) * 1.2;

    if (this.state === 'roll') {
      ctx.translate(0, -this.h * 0.42);
      ctx.rotate(this.stateTimer * 18);
      ctx.translate(0, this.h * 0.42);
    }

    // Flowing dark cloak
    ctx.fillStyle = this.hurtFlashTimer > 0 ? '#f87171' : '#311b1e';
    ctx.beginPath();
    ctx.moveTo(-6, -44 + bob);
    ctx.lineTo(-22 - Math.abs(this.vx) * 0.03, -6);
    ctx.lineTo(2, -10);
    ctx.closePath();
    ctx.fill();

    // Armored Legs
    ctx.fillStyle = '#1f2937';
    const stride = this.state === 'run' ? Math.sin(this.animTime * 15) * 8 : 0;
    ctx.fillRect(-9 + stride * 0.5, -22, 7, 22);
    ctx.fillRect(2 - stride * 0.5, -22, 7, 22);

    // Cuirass Torso
    ctx.fillStyle = this.hurtFlashTimer > 0 ? '#fca5a5' : '#4b5563';
    ctx.fillRect(-11, -46 + bob, 22, 26);

    // Tarnished gold chest trim
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-4, -44 + bob, 8, 18);

    // Knight Helm + Glowing Ember Visor
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(-9, -60 + bob, 18, 15);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(1, -55 + bob, 7, 3);

    // Sword & Slash Arc
    this.renderWeaponAndEffects(ctx, bob);

    ctx.restore();
  }

  private renderWeaponAndEffects(ctx: CanvasRenderingContext2D, bob: number): void {
    let swordAngle = -0.35;
    let showArc = false;
    let arcColor = 'rgba(251, 146, 60, 0.72)';

    if (this.state === 'attack_light_1') {
      const t = this.stateTimer / PLAYER_CONFIG.lightAttack1.duration;
      swordAngle = -1.6 + t * 3.1;
      showArc = this.stateTimer >= PLAYER_CONFIG.lightAttack1.activeStart && this.stateTimer <= PLAYER_CONFIG.lightAttack1.activeEnd;
    } else if (this.state === 'attack_light_2') {
      const t = this.stateTimer / PLAYER_CONFIG.lightAttack2.duration;
      swordAngle = 1.5 - t * 3.1;
      showArc = this.stateTimer >= PLAYER_CONFIG.lightAttack2.activeStart && this.stateTimer <= PLAYER_CONFIG.lightAttack2.activeEnd;
    } else if (this.state === 'attack_light_3') {
      const t = this.stateTimer / PLAYER_CONFIG.lightAttack3.duration;
      swordAngle = -2.1 + t * 3.9;
      showArc = this.stateTimer >= PLAYER_CONFIG.lightAttack3.activeStart && this.stateTimer <= PLAYER_CONFIG.lightAttack3.activeEnd;
      arcColor = 'rgba(248, 113, 113, 0.85)';
    } else if (this.state === 'attack_heavy') {
      const t = this.stateTimer / PLAYER_CONFIG.heavyAttack.duration;
      swordAngle = t < 0.42 ? -2.35 : -2.35 + ((t - 0.42) / 0.58) * 3.85;
      showArc = this.stateTimer >= PLAYER_CONFIG.heavyAttack.activeStart && this.stateTimer <= PLAYER_CONFIG.heavyAttack.activeEnd;
      arcColor = 'rgba(251, 191, 36, 0.9)';
    } else if (this.state === 'parry') {
      swordAngle = -1.1;
      if (this.isParryActive()) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(14, -36 + bob, 20, -1.2, 1.2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (this.state === 'cast_spell') {
      swordAngle = -0.9;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = SPELLS[this.selectedSpell].glowColor;
      ctx.beginPath();
      ctx.arc(18, -38 + bob, 9 + Math.sin(this.animTime * 25) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(6, -34 + bob);
    ctx.rotate(swordAngle);
    // Hilt & Crossguard
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-2, -6, 4, 12);
    // Steel Blade
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(2, -2.5, 40, 5);
    ctx.restore();

    if (showArc) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = arcColor;
      ctx.lineWidth = this.state === 'attack_heavy' ? 12 : 7;
      ctx.beginPath();
      ctx.arc(10, -34 + bob, this.state === 'attack_heavy' ? 58 : 46, -1.1, 1.0);
      ctx.stroke();
      ctx.restore();
    }
  }
}
