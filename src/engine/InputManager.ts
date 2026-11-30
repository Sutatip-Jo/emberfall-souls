export type ActionName =
  | 'jump'
  | 'roll'
  | 'lightAttack'
  | 'heavyAttack'
  | 'parry'
  | 'castSpell'
  | 'heal'
  | 'interact'
  | 'nextSpell'
  | 'toggleAiHud'
  | 'toggleTuning';

interface BufferedInput {
  action: ActionName;
  expiresAt: number;
}

export class InputManager {
  private keysDown = new Set<string>();
  private keysJustPressed = new Set<string>();
  private mouseJustPressed = new Set<number>();
  private buffer: BufferedInput[] = [];
  private nowSec = 0;
  private prevGamepadButtons: boolean[] = [];

  private readonly bufferWindow = 0.16; // 160ms Soulslike input buffer

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.onKeyDown);
      window.addEventListener('keyup', this.onKeyUp);
      window.addEventListener('mousedown', this.onMouseDown);
      window.addEventListener('contextmenu', (e) => e.preventDefault());
    }
  }

  public destroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.onKeyDown);
      window.removeEventListener('keyup', this.onKeyUp);
      window.removeEventListener('mousedown', this.onMouseDown);
    }
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (!this.keysDown.has(code)) {
      this.keysJustPressed.add(code);
      this.mapKeyToBuffer(code);
    }
    this.keysDown.add(code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keysDown.delete(e.code);
  };

  private onMouseDown = (e: MouseEvent): void => {
    // Ignore clicks on UI buttons/overlays
    if ((e.target as HTMLElement)?.closest('button, .modal-panel, .tuning-panel, input, label')) {
      return;
    }
    this.mouseJustPressed.add(e.button);
    if (e.button === 0) this.pushBuffer('lightAttack');
    if (e.button === 2) this.pushBuffer('heavyAttack');
  };

  private mapKeyToBuffer(code: string): void {
    switch (code) {
      case 'Space':
      case 'KeyW':
      case 'ArrowUp':
        this.pushBuffer('jump');
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
      case 'KeyK':
        this.pushBuffer('roll');
        break;
      case 'KeyJ':
      case 'KeyZ':
        this.pushBuffer('lightAttack');
        break;
      case 'KeyU':
      case 'KeyX':
        this.pushBuffer('heavyAttack');
        break;
      case 'KeyQ':
      case 'KeyL':
        this.pushBuffer('parry');
        break;
      case 'KeyC':
      case 'KeyI':
        this.pushBuffer('castSpell');
        break;
      case 'KeyR':
      case 'KeyH':
        this.pushBuffer('heal');
        break;
      case 'KeyE':
      case 'KeyF':
        this.pushBuffer('interact');
        break;
      case 'Tab':
      case 'Digit1':
      case 'Digit2':
      case 'Digit3':
      case 'Digit4':
        this.pushBuffer('nextSpell');
        break;
      case 'F2':
        this.pushBuffer('toggleTuning');
        break;
      case 'F3':
        this.pushBuffer('toggleAiHud');
        break;
    }
  }

  public pushBuffer(action: ActionName): void {
    this.buffer = this.buffer.filter((b) => b.action !== action);
    this.buffer.push({ action, expiresAt: this.nowSec + this.bufferWindow });
  }

  private virtualAxis = 0;

  public setVirtualAxis(axis: number): void {
    this.virtualAxis = axis;
  }

  public update(dt: number): void {
    this.nowSec += dt;
    this.pollGamepad();
    this.buffer = this.buffer.filter((b) => b.expiresAt >= this.nowSec);
  }

  public endFrame(): void {
    this.keysJustPressed.clear();
    this.mouseJustPressed.clear();
  }

  public getHorizontalAxis(): number {
    let axis = this.virtualAxis;
    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) axis -= 1;
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) axis += 1;
    axis = Math.max(-1, Math.min(1, axis));

    const gp = this.getActiveGamepad();
    if (gp && Math.abs(gp.axes[0] ?? 0) > 0.22) {
      axis = Math.sign(gp.axes[0]);
    }
    return axis;
  }

  public isDropDownHeld(): boolean {
    return this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown');
  }

  public consumeBuffered(action: ActionName): boolean {
    const idx = this.buffer.findIndex((b) => b.action === action && b.expiresAt >= this.nowSec);
    if (idx !== -1) {
      this.buffer.splice(idx, 1);
      return true;
    }
    return false;
  }

  public peekKeyJustPressed(code: string): boolean {
    return this.keysJustPressed.has(code);
  }

  private getActiveGamepad(): Gamepad | null {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    for (const pad of pads) {
      if (pad && pad.connected) return pad;
    }
    return null;
  }

  private pollGamepad(): void {
    const gp = this.getActiveGamepad();
    if (!gp) return;

    const mappings: Array<[number, ActionName]> = [
      [0, 'jump'],        // A / Cross
      [1, 'roll'],        // B / Circle
      [2, 'castSpell'],   // X / Square
      [3, 'heal'],        // Y / Triangle
      [4, 'parry'],       // LB / L1
      [5, 'lightAttack'], // RB / R1
      [7, 'heavyAttack'], // RT / R2
      [6, 'nextSpell'],   // LT / L2
    ];

    for (const [btnIndex, action] of mappings) {
      const pressed = Boolean(gp.buttons[btnIndex]?.pressed);
      const wasPressed = Boolean(this.prevGamepadButtons[btnIndex]);
      if (pressed && !wasPressed) {
        this.pushBuffer(action);
      }
      this.prevGamepadButtons[btnIndex] = pressed;
    }
  }
}
