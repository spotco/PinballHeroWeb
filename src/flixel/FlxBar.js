import { FlxSprite } from './FlxSprite.js';
import { FlxPoint } from './FlxPoint.js';

export class FlxBar extends FlxSprite {
  static FILL_LEFT_TO_RIGHT = 1;
  static FILL_RIGHT_TO_LEFT = 2;
  static FILL_TOP_TO_BOTTOM = 3;
  static FILL_BOTTOM_TO_TOP = 4;

  constructor(
    x = 0,
    y = 0,
    direction = FlxBar.FILL_LEFT_TO_RIGHT,
    width = 100,
    height = 10,
    parentRef = null,
    variable = '',
    min = 0,
    max = 100,
    border = false
  ) {
    super(x, y);
    this.fillDirection = direction;
    this.barWidth = width;
    this.barHeight = height;
    this.width = border ? width + 2 : width;
    this.height = border ? height + 2 : height;
    this.origin.make(this.width * 0.5, this.height * 0.5);

    this.parent = parentRef;
    this.parentVariable = variable;
    this.min = min;
    this.max = max;
    this.border = border;
    this.fixedPosition = true;
    this.positionOffset = new FlxPoint(0, 0);

    this.emptyColor = '#005100';
    this.fillColor = '#00F400';
    this.borderColor = '#FFFFFF';
  }

  trackParent(offsetX, offsetY) {
    this.fixedPosition = false;
    this.positionOffset.make(offsetX, offsetY);
    if (this.parent) {
      if (this.parent.scrollFactor) {
        this.scrollFactor.x = this.parent.scrollFactor.x;
        this.scrollFactor.y = this.parent.scrollFactor.y;
      }
      this.x = this.parent.x + offsetX;
      this.y = this.parent.y + offsetY;
    }
  }

  stopTrackingParent(posX, posY) {
    this.fixedPosition = true;
    this.x = posX;
    this.y = posY;
  }

  _syncPosition() {
    if (this.parent && !this.fixedPosition) {
      this.x = this.parent.x + this.positionOffset.x;
      this.y = this.parent.y + this.positionOffset.y;
    }
  }

  update() {
    this._syncPosition();
  }

  draw(ctx, camera) {
    if (!this.visible || !this.exists || this.alpha <= 0) return;
    if (this.cameras != null && !this.cameras.includes(camera)) return;

    this._syncPosition();

    const range = this.max - this.min;
    let pct = 0;
    if (this.parent && this.parentVariable && range > 0) {
      const raw = Number(this.parent[this.parentVariable]);
      pct = Math.max(0, Math.min(1, (raw - this.min) / range));
    }

    const clampedAlpha = Math.max(0, Math.min(1, this.alpha));
    ctx.save();
    ctx.globalAlpha *= clampedAlpha;

    const px = this.x;
    const py = this.y;

    if (this.border) {
      ctx.fillStyle = this.borderColor;
      ctx.fillRect(px, py, this.width, this.height);
    }

    const innerX = this.border ? px + 1 : px;
    const innerY = this.border ? py + 1 : py;

    ctx.fillStyle = this.emptyColor;
    ctx.fillRect(innerX, innerY, this.barWidth, this.barHeight);

    const fillW = Math.round(pct * this.barWidth);
    if (fillW > 0) {
      ctx.fillStyle = this.fillColor;
      ctx.fillRect(innerX, innerY, fillW, this.barHeight);
    }

    ctx.restore();
  }
}
