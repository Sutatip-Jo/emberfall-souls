import './ui/style.css';
import { FIXED_DT } from './data/playerConfig';
import { loadSaveData, resetSaveData } from './engine/SaveSystem';
import { GameEngine } from './game/GameEngine';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const initialSave = await loadSaveData();
  let engine = new GameEngine(initialSave);
  let running = false;

  const hud = new HudController(
    engine,
    () => {
      running = true;
    },
    async () => {
      const fresh = await resetSaveData();
      engine = new GameEngine(fresh);
      engine.placePlayerAtBonfire(fresh.lastBonfireId);
      hud.sync(engine.getHudSnapshot());
    }
  );

  let lastTime = performance.now();
  let accumulator = 0;

  const frame = (now: number) => {
    const delta = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    if (running) {
      accumulator += delta;
      while (accumulator >= FIXED_DT) {
        engine.fixedUpdate(FIXED_DT, window.innerWidth, window.innerHeight);
        accumulator -= FIXED_DT;
      }
    } else {
      engine.world.update(delta, engine.particles);
      engine.particles.update(delta);
    }

    engine.render(ctx, window.innerWidth, window.innerHeight);
    if (running) {
      hud.sync(engine.getHudSnapshot());
    }

    requestAnimationFrame(frame);
  };

  requestAnimationFrame(frame);
}

void bootstrap();
