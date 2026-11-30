import { WORLD_HEIGHT, WORLD_WIDTH } from '../data/worldMap';

export class Camera2D {
  public x = 0;
  public y = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  public shakeOffsetX = 0;
  public shakeOffsetY = 0;

  public follow(
    targetX: number,
    targetY: number,
    facing: 1 | -1,
    viewWidth: number,
    viewHeight: number,
    dt: number,
    arenaLocked: boolean,
    arenaMinX = 2910
  ): void {
    const lookAheadX = arenaLocked ? 0 : facing * 75;
    const desiredX = targetX + lookAheadX - viewWidth * 0.5;
    const desiredY = targetY - viewHeight * 0.62;

    const lerp = 1 - Math.exp(-7.5 * dt);
    this.x += (desiredX - this.x) * lerp;
    this.y += (desiredY - this.y) * lerp;

    const minX = arenaLocked ? arenaMinX : 0;
    const maxX = Math.max(minX, WORLD_WIDTH - viewWidth);
    const maxY = Math.max(0, WORLD_HEIGHT - viewHeight);

    this.x = Math.max(minX, Math.min(maxX, this.x));
    this.y = Math.max(0, Math.min(maxY, this.y));

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const mag = this.shakeIntensity * (this.shakeTimer / 0.25);
      this.shakeOffsetX = (Math.random() * 2 - 1) * mag;
      this.shakeOffsetY = (Math.random() * 2 - 1) * mag;
    } else {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
    }
  }

  public shake(intensity: number, duration = 0.22): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }
}
