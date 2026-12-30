import { FlxG } from './FlxG.js';
import { FlxCamera } from './FlxCamera.js';

const STEP_MS = 1000 / 60;
const MAX_STEPS_PER_FRAME = 4;
const SAVE_KEY = 'pinballhero_save_v1';

const PREVENT_DEFAULT_CODES = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space'
]);

function mapKeyEventToFlixel(e) {
  const code = e.code || '';
  if (code.startsWith('Key') && code.length === 4) {
    return code.slice(3).toUpperCase();
  }
  if (code.startsWith('Digit') && code.length === 6) {
    const names = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
    return names[Number(code[5])] || null;
  }
  switch (code) {
    case 'ArrowUp': return 'UP';
    case 'ArrowDown': return 'DOWN';
    case 'ArrowLeft': return 'LEFT';
    case 'ArrowRight': return 'RIGHT';
    case 'Space': return 'SPACE';
    case 'Enter': return 'ENTER';
    case 'Escape': return 'ESCAPE';
    case 'ShiftLeft':
    case 'ShiftRight': return 'SHIFT';
    case 'ControlLeft':
    case 'ControlRight': return 'CONTROL';
    default: break;
  }
  const key = (e.key || '').toUpperCase();
  if (key.length === 1 && key >= 'A' && key <= 'Z') return key;
  if (key === ' ') return 'SPACE';
  return null;
}

export class FlxGame {
  constructor(canvasOrId, InitialStateClass, width = 1000, height = 500) {
    this.canvas = typeof canvasOrId === 'string'
      ? document.getElementById(canvasOrId)
      : canvasOrId;
    this.ctx = this.canvas.getContext('2d');

    FlxG.width = width;
    FlxG.height = height;
    FlxG.elapsed = 1 / 60;
    FlxG._game = this;

    this.canvas.width = width;
    this.canvas.height = height;

    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.mute === 'boolean') {
          FlxG.mute = parsed.mute;
        }
      }
    } catch (_e) {}

    this._state = null;
    this._requestedState = null;
    this._running = false;
    this._rafId = 0;
    this._lastTime = 0;
    this._accumulator = 0;
    this._activePointerId = null;
    this._letterboxPointerId = null;
    this.onAfterRender = null;

    this._bindInput();

    if (InitialStateClass) {
      const initial = typeof InitialStateClass === 'function'
        ? new InitialStateClass()
        : InitialStateClass;
      this._performStateSwitch(initial);
    }
  }

  _mapPointerCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return { x: FlxG.mouse.screenX, y: FlxG.mouse.screenY };
    }
    return {
      x: ((e.clientX - rect.left) / rect.width) * FlxG.width,
      y: ((e.clientY - rect.top) / rect.height) * FlxG.height
    };
  }

  _bindInput() {
    this._onKeyDown = (e) => {
      if (PREVENT_DEFAULT_CODES.has(e.code)) {
        e.preventDefault();
      }
      FlxG.unlockAudio();
      const name = mapKeyEventToFlixel(e);
      if (!name) return;
      if (name === 'M') {
        e.preventDefault();
        if (!e.repeat) {
          FlxG.toggleMute();
        }
        return;
      }
      FlxG.keys._onKeyDown(name);
    };

    this._onKeyUp = (e) => {
      const name = mapKeyEventToFlixel(e);
      if (!name || name === 'M') return;
      FlxG.keys._onKeyUp(name);
    };

    this._onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (this._activePointerId !== null) return;
      this._activePointerId = e.pointerId;
      FlxG.unlockAudio();
      const pt = this._mapPointerCoords(e);
      FlxG.mouse._onDown(pt.x, pt.y);
      try {
        if (this.canvas.setPointerCapture) {
          this.canvas.setPointerCapture(e.pointerId);
        }
      } catch (_err) {}
    };

    this._onPointerMove = (e) => {
      if (this._activePointerId !== null && e.pointerId !== this._activePointerId) return;
      const pt = this._mapPointerCoords(e);
      FlxG.mouse._onMove(pt.x, pt.y);
    };

    this._onPointerUp = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (this._letterboxPointerId !== null && e.pointerId === this._letterboxPointerId) {
        this._letterboxPointerId = null;
        if (e.target !== this.canvas && !(e.target && e.target.closest && e.target.closest('button, a, .touch-controls'))) {
          FlxG.triggerScreenTap();
        }
        return;
      }
      if (e.pointerId !== this._activePointerId) return;
      this._activePointerId = null;
      const pt = this._mapPointerCoords(e);
      FlxG.mouse._onUp(pt.x, pt.y);
      try {
        if (this.canvas.releasePointerCapture && this.canvas.hasPointerCapture && this.canvas.hasPointerCapture(e.pointerId)) {
          this.canvas.releasePointerCapture(e.pointerId);
        }
      } catch (_err) {}
    };

    this._onPointerCancel = (e) => {
      if (e.pointerId === this._letterboxPointerId) {
        this._letterboxPointerId = null;
      }
      if (e.pointerId !== this._activePointerId) return;
      this._activePointerId = null;
      FlxG.mouse._onUp();
    };

    this._onWindowPointerDown = (e) => {
      FlxG.unlockAudio();
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target === this.canvas) return;
      if (e.target && e.target.closest && e.target.closest('button, a, .touch-controls')) return;
      if (this._activePointerId === null && this._letterboxPointerId === null) {
        this._letterboxPointerId = e.pointerId;
      }
    };

    this._onWindowTouchStart = () => {
      FlxG.unlockAudio();
    };

    this._onBlur = () => {
      FlxG.keys._reset();
      this._letterboxPointerId = null;
      if (this._activePointerId !== null || FlxG.mouse._down) {
        this._activePointerId = null;
        FlxG.mouse._onUp();
      } else {
        FlxG.mouse._reset();
      }
    };

    this._onContextMenu = (e) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    window.addEventListener('touchstart', this._onWindowTouchStart, { passive: true });
    window.addEventListener('pointerdown', this._onWindowPointerDown, { passive: true });
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerCancel);
    this.canvas.addEventListener('contextmenu', this._onContextMenu);
  }

  requestStateSwitch(newState) {
    this._requestedState = newState;
  }

  _performStateSwitch(newState) {
    this._requestedState = null;
    if (this._state) {
      this._state.destroy();
    }
    const defaultCam = new FlxCamera(0, 0, FlxG.width, FlxG.height);
    FlxG.resetCameras(defaultCam);
    FlxG.mouse._clearTransient();
    FlxG._clearScreenTap();
    this._state = newState;
    if (this._state && typeof this._state.create === 'function') {
      this._state.create();
    }
    if (typeof this.onAfterRender === 'function') {
      this.onAfterRender();
    }
  }

  stepOneFrame() {
    FlxG.keys._update();
    FlxG.mouse._update();
    FlxG._updateScreenTap();

    if (this._state) {
      this._state.update();
    }

    for (let i = 0; i < FlxG.cameras.length; i++) {
      const cam = FlxG.cameras[i];
      if (cam && cam.exists && cam.active) {
        cam.update();
      }
    }

    if (this._requestedState) {
      this._performStateSwitch(this._requestedState);
    }

    this.render();
  }

  render() {
    const ctx = this.ctx;
    if (!ctx || !this._state) return;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, FlxG.width, FlxG.height);

    for (let i = 0; i < FlxG.cameras.length; i++) {
      const cam = FlxG.cameras[i];
      if (!cam || !cam.exists || !cam.visible) continue;

      if (cam.bgColor != null) {
        const a = ((cam.bgColor >>> 24) & 0xFF) / 255;
        if (a > 0) {
          const r = (cam.bgColor >>> 16) & 0xFF;
          const g = (cam.bgColor >>> 8) & 0xFF;
          const b = cam.bgColor & 0xFF;
          ctx.save();
          ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
          ctx.fillRect(0, 0, FlxG.width, FlxG.height);
          ctx.restore();
        }
      }

      ctx.save();
      ctx.imageSmoothingEnabled = !!cam.antialiasing;
      cam.applyTransform(ctx);
      this._state.draw(ctx, cam);
      ctx.restore();
    }

    if (typeof this.onAfterRender === 'function') {
      this.onAfterRender();
    }
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._lastTime = performance.now();
    this._accumulator = 0;

    const loop = (now) => {
      if (!this._running) return;
      let dt = now - this._lastTime;
      this._lastTime = now;
      if (dt < 0) dt = 0;
      if (dt > 250) dt = 250;

      this._accumulator += dt;
      let steps = 0;
      while (this._accumulator >= STEP_MS && steps < MAX_STEPS_PER_FRAME) {
        this._accumulator -= STEP_MS;
        FlxG.keys._update();
        FlxG.mouse._update();
        FlxG._updateScreenTap();

        if (this._state) {
          this._state.update();
        }
        for (let i = 0; i < FlxG.cameras.length; i++) {
          const cam = FlxG.cameras[i];
          if (cam && cam.exists && cam.active) {
            cam.update();
          }
        }
        if (this._requestedState) {
          this._performStateSwitch(this._requestedState);
        }
        steps++;
      }

      if (steps >= MAX_STEPS_PER_FRAME && this._accumulator > STEP_MS) {
        this._accumulator = 0;
      }

      this.render();
      this._rafId = requestAnimationFrame(loop);
    };

    this._rafId = requestAnimationFrame(loop);
  }

  stop() {
    this._running = false;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = 0;
    }
  }

  destroy() {
    this.stop();
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    window.removeEventListener('touchstart', this._onWindowTouchStart);
    window.removeEventListener('pointerdown', this._onWindowPointerDown);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerCancel);
    this.canvas.removeEventListener('contextmenu', this._onContextMenu);
    if (this._state) {
      this._state.destroy();
      this._state = null;
    }
  }
}
