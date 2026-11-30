import {
  BONFIRES,
  BOSS_ARENA_LEFT_WALL_X,
  GROUND_Y,
  LORE_TABLETS,
  PLATFORMS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../data/worldMap';
import { BonfireDef, DroppedSouls, LoreTabletDef, Platform } from '../engine/types';
import { ParticleSystem } from './ParticleSystem';

export class World {
  public platforms: Platform[] = PLATFORMS;
  public bonfires: BonfireDef[] = BONFIRES;
  public tablets: LoreTabletDef[] = LORE_TABLETS;
  public bossArenaLocked = false;
  private animTime = 0;

  public resolvePhysics(
    entity: { x: number; y: number; vx: number; vy: number; w: number; h: number; onGround: boolean },
    dt: number,
    ignoreOneWay = false
  ): void {
    const prevBottom = entity.y + entity.h;

    // Horizontal
    entity.x += entity.vx * dt;
    for (const plat of this.getActivePlatforms()) {
      if (plat.oneWay) continue;
      if (this.aabbOverlap(entity.x, entity.y, entity.w, entity.h, plat)) {
        if (entity.vx > 0) {
          entity.x = plat.x - entity.w;
        } else if (entity.vx < 0) {
          entity.x = plat.x + plat.w;
        }
        entity.vx = 0;
      }
    }

    // Vertical
    entity.y += entity.vy * dt;
    entity.onGround = false;

    for (const plat of this.getActivePlatforms()) {
      if (!this.aabbOverlap(entity.x, entity.y, entity.w, entity.h, plat)) continue;

      if (plat.oneWay) {
        if (!ignoreOneWay && entity.vy >= 0 && prevBottom <= plat.y + 8) {
          entity.y = plat.y - entity.h;
          entity.vy = 0;
          entity.onGround = true;
        }
      } else {
        if (entity.vy >= 0 && prevBottom <= plat.y + 18) {
          entity.y = plat.y - entity.h;
          entity.vy = 0;
          entity.onGround = true;
        } else if (entity.vy < 0) {
          entity.y = plat.y + plat.h;
          entity.vy = 0;
        }
      }
    }
  }

  public getActivePlatforms(): Platform[] {
    if (!this.bossArenaLocked) return this.platforms;
    return [
      ...this.platforms,
      { x: BOSS_ARENA_LEFT_WALL_X - 24, y: 0, w: 24, h: GROUND_Y, kind: 'boss_gate' },
    ];
  }

  private aabbOverlap(x: number, y: number, w: number, h: number, p: Platform): boolean {
    return x < p.x + p.w && x + w > p.x && y < p.y + p.h && y + h > p.y;
  }

  public update(dt: number, particles: ParticleSystem): void {
    this.animTime += dt;

    // Ambient ash snowfall & bonfire sparks
    if (Math.random() < 0.35) {
      particles.emit(Math.random() * WORLD_WIDTH, 120 + Math.random() * 250, 1, {
        speedMin: 12,
        speedMax: 35,
        angleMin: Math.PI * 0.35,
        angleMax: Math.PI * 0.65,
        sizeMin: 1,
        sizeMax: 2.4,
        lifeMin: 1.4,
        lifeMax: 2.5,
        color: 'rgba(209, 213, 219, 0.5)',
        gravity: 8,
      });
    }

    for (const bf of this.bonfires) {
      if (Math.random() < 0.42) {
        particles.emit(bf.x + (Math.random() - 0.5) * 14, bf.y - 16, 1, {
          speedMin: 25,
          speedMax: 75,
          angleMin: -Math.PI * 0.65,
          angleMax: -Math.PI * 0.35,
          sizeMin: 1.5,
          sizeMax: 3.5,
          lifeMin: 0.45,
          lifeMax: 0.9,
          color: Math.random() < 0.5 ? '#fb923c' : '#fde047',
          gravity: -28,
          additive: true,
        });
      }
    }
  }

  public renderBackground(
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    viewW: number,
    viewH: number
  ): void {
    // Deep twilight dark-fantasy sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, viewH);
    sky.addColorStop(0, '#09090d');
    sky.addColorStop(0.55, '#16131a');
    sky.addColorStop(1, '#261717');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, viewH);

    // Pale Blood-Moon
    const moonX = viewW * 0.72 - camX * 0.04;
    const moonY = viewH * 0.22 - camY * 0.03;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 20, moonX, moonY, 160);
    moonGlow.addColorStop(0, 'rgba(254, 215, 170, 0.35)');
    moonGlow.addColorStop(1, 'rgba(254, 215, 170, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 160, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e7d7c1';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 38, 0, Math.PI * 2);
    ctx.fill();

    // Far parallax cathedral silhouettes (0.18x)
    ctx.fillStyle = '#120f14';
    for (let i = 0; i < 18; i++) {
      const rx = i * 320 - ((camX * 0.18) % 320) - 100;
      const towerH = 220 + ((i * 73) % 140);
      ctx.fillRect(rx, viewH - towerH, 110, towerH);
      ctx.beginPath();
      ctx.moveTo(rx - 10, viewH - towerH);
      ctx.lineTo(rx + 55, viewH - towerH - 65);
      ctx.lineTo(rx + 120, viewH - towerH);
      ctx.closePath();
      ctx.fill();
    }

    // Mid parallax gothic arches (0.42x)
    ctx.fillStyle = '#1b161b';
    for (let i = 0; i < 24; i++) {
      const px = i * 240 - ((camX * 0.42) % 240) - 60;
      ctx.fillRect(px, viewH - 290, 26, 290);
      ctx.fillRect(px + 120, viewH - 290, 26, 290);
      ctx.fillRect(px, viewH - 300, 146, 20);
    }
  }

  public renderForeground(
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    droppedSouls: DroppedSouls | null,
    activeBonfireId: string
  ): void {
    // Platforms & Stone Ruins
    for (const p of this.getActivePlatforms()) {
      const sx = p.x - camX;
      const sy = p.y - camY;

      if (p.kind === 'boss_gate') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
        ctx.fillRect(sx, sy, p.w, p.h);
        ctx.restore();
        continue;
      }

      if (p.kind === 'bridge') {
        ctx.fillStyle = '#3f3632';
        ctx.fillRect(sx, sy, p.w, p.h);
        ctx.fillStyle = '#78665a';
        ctx.fillRect(sx, sy, p.w, 4);
      } else {
        ctx.fillStyle = '#1f1b1c';
        ctx.fillRect(sx, sy, p.w, p.h);
        ctx.fillStyle = '#443a38';
        ctx.fillRect(sx, sy, p.w, 6);
        // Stone brick joints
        ctx.strokeStyle = '#141112';
        ctx.lineWidth = 1;
        for (let bx = 0; bx < p.w; bx += 48) {
          ctx.beginPath();
          ctx.moveTo(sx + bx, sy + 6);
          ctx.lineTo(sx + bx, sy + Math.min(p.h, 80));
          ctx.stroke();
        }
      }
    }

    // Lore Tablets
    for (const t of this.tablets) {
      const tx = t.x - camX;
      const ty = t.y - camY;
      ctx.fillStyle = '#4b4442';
      ctx.fillRect(tx - 12, ty - 42, 24, 42);
      ctx.fillStyle = '#93c5fd';
      ctx.fillRect(tx - 6, ty - 34, 12, 3);
      ctx.fillRect(tx - 6, ty - 26, 12, 3);
    }

    // Bonfires (Ashen Shrines)
    for (const bf of this.bonfires) {
      const bx = bf.x - camX;
      const by = bf.y - camY;
      const isLit = bf.id === activeBonfireId;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(bx, by - 22, 6, bx, by - 22, isLit ? 95 : 65);
      glow.addColorStop(0, isLit ? 'rgba(251, 146, 60, 0.5)' : 'rgba(245, 158, 11, 0.3)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by - 22, isLit ? 95 : 65, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Ash mound + coiled sword
      ctx.fillStyle = '#374151';
      ctx.beginPath();
      ctx.moveTo(bx - 22, by);
      ctx.lineTo(bx + 22, by);
      ctx.lineTo(bx + 10, by - 10);
      ctx.lineTo(bx - 10, by - 10);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#d1d5db';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx + 2, by - 8);
      ctx.lineTo(bx - 2, by - 46);
      ctx.stroke();

      // Flame
      const flameH = 18 + Math.sin(this.animTime * 12) * 4;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(bx, by - 18, 9, flameH * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(bx, by - 16, 4.5, flameH * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dropped Souls Corpse Orb
    if (droppedSouls) {
      const ox = droppedSouls.x - camX;
      const oy = droppedSouls.y - camY + Math.sin(this.animTime * 4) * 5;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createRadialGradient(ox, oy, 3, ox, oy, 32);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.5, 'rgba(34, 211, 238, 0.65)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ox, oy, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Abyssal pit fog at bottom
    const pitFog = ctx.createLinearGradient(0, WORLD_HEIGHT - camY - 120, 0, WORLD_HEIGHT - camY);
    pitFog.addColorStop(0, 'rgba(10, 8, 12, 0)');
    pitFog.addColorStop(1, 'rgba(10, 8, 12, 0.95)');
    ctx.fillStyle = pitFog;
    ctx.fillRect(0, WORLD_HEIGHT - camY - 120, 2200, 140);
  }
}
