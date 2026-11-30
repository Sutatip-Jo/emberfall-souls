export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  gravity: number;
  additive?: boolean;
}

export class ParticleSystem {
  public particles: Particle[] = [];

  public emit(
    x: number,
    y: number,
    count: number,
    opts: {
      speedMin?: number;
      speedMax?: number;
      angleMin?: number;
      angleMax?: number;
      sizeMin?: number;
      sizeMax?: number;
      lifeMin?: number;
      lifeMax?: number;
      color: string;
      gravity?: number;
      additive?: boolean;
    }
  ): void {
    const speedMin = opts.speedMin ?? 40;
    const speedMax = opts.speedMax ?? 180;
    const angleMin = opts.angleMin ?? 0;
    const angleMax = opts.angleMax ?? Math.PI * 2;
    const sizeMin = opts.sizeMin ?? 2;
    const sizeMax = opts.sizeMax ?? 5;
    const lifeMin = opts.lifeMin ?? 0.25;
    const lifeMax = opts.lifeMax ?? 0.6;
    const gravity = opts.gravity ?? 260;

    for (let i = 0; i < count; i++) {
      const angle = angleMin + Math.random() * (angleMax - angleMin);
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const life = lifeMin + Math.random() * (lifeMax - lifeMin);
      const size = sizeMin + Math.random() * (sizeMax - sizeMin);

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size,
        life,
        maxLife: life,
        color: opts.color,
        gravity,
        additive: opts.additive,
      });
    }
  }

  public update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  public render(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.additive) {
        ctx.globalCompositeOperation = 'lighter';
      }
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - camX, p.y - camY, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
