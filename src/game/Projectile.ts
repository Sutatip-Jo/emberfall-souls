import { Facing, Rect } from '../engine/types';
import { ParticleSystem } from './ParticleSystem';

export interface ProjectileOptions {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  poiseDamage: number;
  owner: 'player' | 'enemy';
  color: string;
  glowColor: string;
  life: number;
  kind: 'bolt' | 'crescent' | 'homing_ember' | 'abyssal_wave';
  piercing?: boolean;
  facing?: Facing;
}

export class Projectile {
  public id: string;
  public x: number;
  public y: number;
  public vx: number;
  public vy: number;
  public radius: number;
  public damage: number;
  public poiseDamage: number;
  public owner: 'player' | 'enemy';
  public color: string;
  public glowColor: string;
  public life: number;
  public maxLife: number;
  public kind: ProjectileOptions['kind'];
  public piercing: boolean;
  public facing: Facing;
  public alive = true;
  public hitIds = new Set<string>();

  constructor(opts: ProjectileOptions) {
    this.id = `proj_${Math.random().toString(36).slice(2, 9)}`;
    this.x = opts.x;
    this.y = opts.y;
    this.vx = opts.vx;
    this.vy = opts.vy;
    this.radius = opts.radius;
    this.damage = opts.damage;
    this.poiseDamage = opts.poiseDamage;
    this.owner = opts.owner;
    this.color = opts.color;
    this.glowColor = opts.glowColor;
    this.life = opts.life;
    this.maxLife = opts.life;
    this.kind = opts.kind;
    this.piercing = Boolean(opts.piercing);
    this.facing = opts.facing ?? (opts.vx >= 0 ? 1 : -1);
  }

  public getRect(): Rect {
    return {
      x: this.x - this.radius,
      y: this.y - this.radius,
      w: this.radius * 2,
      h: this.radius * 2,
    };
  }

  public update(dt: number, particles: ParticleSystem, targetPos?: { x: number; y: number }): void {
    this.life -= dt;
    if (this.life <= 0) {
      this.alive = false;
      return;
    }

    if (this.kind === 'homing_ember' && targetPos) {
      const dx = targetPos.x - this.x;
      const dy = targetPos.y - this.y;
      const dist = Math.hypot(dx, dy) || 1;
      const steer = 680 * dt;
      this.vx += (dx / dist) * steer;
      this.vy += (dy / dist) * steer;
      const speed = Math.hypot(this.vx, this.vy);
      const maxSpeed = 420;
      if (speed > maxSpeed) {
        this.vx = (this.vx / speed) * maxSpeed;
        this.vy = (this.vy / speed) * maxSpeed;
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (Math.random() < 0.65) {
      particles.emit(this.x, this.y, 1, {
        speedMin: 8,
        speedMax: 40,
        sizeMin: 1.5,
        sizeMax: 3.5,
        lifeMin: 0.12,
        lifeMax: 0.25,
        color: this.glowColor,
        gravity: -20,
        additive: true,
      });
    }
  }

  public render(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    const sx = this.x - camX;
    const sy = this.y - camY;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    if (this.kind === 'crescent') {
      ctx.translate(sx, sy);
      ctx.scale(this.facing, 1);
      ctx.strokeStyle = this.glowColor;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-6, 0, this.radius * 1.15, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();

      ctx.strokeStyle = this.color;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(-10, 0, this.radius, -Math.PI * 0.36, Math.PI * 0.36);
      ctx.stroke();
    } else if (this.kind === 'abyssal_wave') {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.ellipse(sx, sy, this.radius * 0.85, this.radius * 1.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.glowColor;
      ctx.beginPath();
      ctx.ellipse(sx, sy, this.radius * 0.45, this.radius * 1.0, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, this.radius * 1.6);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, this.glowColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, this.radius * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
