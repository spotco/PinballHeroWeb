import { FlxBasic } from './FlxBasic.js';
import { FlxPoint } from './FlxPoint.js';
import { FlxG } from './FlxG.js';

export class FlxCamera extends FlxBasic {
  static SHAKE_BOTH_AXES = 0;
  static SHAKE_HORIZONTAL_ONLY = 1;
  static SHAKE_VERTICAL_ONLY = 2;

  constructor(x = 0, y = 0, width = 1000, height = 500, zoom = 1) {
    super();
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.zoom = zoom || 1;
    this.bgColor = 0xFF000000;
    this.antialiasing = false;

    this.scroll = new FlxPoint(0, 0);
    this._focus = new FlxPoint(500, 250);

    this._fxShakeIntensity = 0;
    this._fxShakeDuration = 0;
    this._fxShakeComplete = null;
    this._fxShakeDirection = FlxCamera.SHAKE_BOTH_AXES;
    this._fxShakeOffset = new FlxPoint(0, 0);
  }

  focusOn(pt) {
    this._focus.x = pt.x;
    this._focus.y = pt.y;
    this.scroll.make(pt.x - this.width * 0.5, pt.y - this.height * 0.5);
  }

  shake(intensity = 0.05, duration = 0.5, onComplete = null, force = true, direction = FlxCamera.SHAKE_BOTH_AXES) {
    if (!force && (this._fxShakeOffset.x !== 0 || this._fxShakeOffset.y !== 0)) {
      return;
    }
    this._fxShakeIntensity = intensity;
    this._fxShakeDuration = duration;
    this._fxShakeComplete = onComplete;
    this._fxShakeDirection = direction;
    this._fxShakeOffset.make(0, 0);
  }

  stopFX() {
    this._fxShakeDuration = 0;
    this._fxShakeOffset.make(0, 0);
    this._fxShakeComplete = null;
  }

  update() {
    if (this._fxShakeDuration > 0) {
      this._fxShakeDuration -= FlxG.elapsed;
      if (this._fxShakeDuration <= 0) {
        this._fxShakeDuration = 0;
        this._fxShakeOffset.make(0, 0);
        if (this._fxShakeComplete) {
          const cb = this._fxShakeComplete;
          this._fxShakeComplete = null;
          cb();
        }
      } else {
        const dir = this._fxShakeDirection;
        if (dir === FlxCamera.SHAKE_BOTH_AXES || dir === FlxCamera.SHAKE_HORIZONTAL_ONLY) {
          this._fxShakeOffset.x = (Math.random() * 2 - 1) * this._fxShakeIntensity * 1000;
        } else {
          this._fxShakeOffset.x = 0;
        }
        if (dir === FlxCamera.SHAKE_BOTH_AXES || dir === FlxCamera.SHAKE_VERTICAL_ONLY) {
          this._fxShakeOffset.y = (Math.random() * 2 - 1) * this._fxShakeIntensity * 500;
        } else {
          this._fxShakeOffset.y = 0;
        }
      }
    }
  }

  applyTransform(ctx) {
    ctx.translate(500 + this._fxShakeOffset.x, 250 + this._fxShakeOffset.y);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this._focus.x, -this._focus.y);
  }
}
