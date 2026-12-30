import { FlxObject } from './FlxObject.js';
import { FlxPoint } from './FlxPoint.js';
import { FlxG } from './FlxG.js';
import { Resource } from '../Resource.js';

const _tintCache = new Map();
const MAX_TINT_CACHE = 256;

function getTintedFrame(graphicKey, img, sx, sy, sw, sh, color) {
  const rgb = color & 0xFFFFFF;
  const cacheKey = `${graphicKey}|${sx}|${sy}|${sw}|${sh}|${rgb}`;
  const cached = _tintCache.get(cacheKey);
  if (cached) return cached;

  const off = document.createElement('canvas');
  off.width = Math.max(1, sw);
  off.height = Math.max(1, sh);
  const octx = off.getContext('2d');
  octx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  octx.globalCompositeOperation = 'multiply';
  octx.fillStyle = `#${rgb.toString(16).padStart(6, '0')}`;
  octx.fillRect(0, 0, sw, sh);
  octx.globalCompositeOperation = 'destination-in';
  octx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

  if (_tintCache.size >= MAX_TINT_CACHE) {
    const firstKey = _tintCache.keys().next().value;
    _tintCache.delete(firstKey);
  }
  _tintCache.set(cacheKey, off);
  return off;
}

export class FlxSprite extends FlxObject {
  constructor(x = 0, y = 0, simpleGraphic = null) {
    super(x, y, 0, 0);
    this.scale = new FlxPoint(1, 1);
    this.origin = new FlxPoint(0, 0);
    this.offset = new FlxPoint(0, 0);
    this.angle = 0;
    this.alpha = 1;
    this.color = 0xFFFFFF;
    this.facing = FlxObject.RIGHT;
    this.scrollFactor = new FlxPoint(1, 1);
    this.antialiasing = false;
    this.finished = false;

    this.frameWidth = 0;
    this.frameHeight = 0;
    this.frames = 1;
    this.frame = 0;

    this._graphicKey = null;
    this._image = null;
    this._cols = 1;
    this._rows = 1;
    this._animated = false;
    this._reqWidth = 0;
    this._reqHeight = 0;

    this._fillColor = null;
    this._fillAlpha = 1;

    this._animations = {};
    this._curAnim = null;
    this._curFrame = 0;
    this._frameTimer = 0;

    this._customDraw = null;

    if (simpleGraphic != null) {
      this.loadGraphic(simpleGraphic);
    }
  }

  set_position(x, y) {
    this.x = x;
    this.y = y;
    return this;
  }

  set_scale(sc) {
    this.scale.x = sc;
    this.scale.y = sc;
    return this;
  }

  set_cameras(c) {
    this.cameras = c;
    return this;
  }

  loadGraphic(key, animated = false, reverse = false, width = 0, height = 0) {
    this._graphicKey = key;
    this._animated = animated;
    this._reqWidth = width;
    this._reqHeight = height;
    this._fillColor = null;
    this._fillAlpha = 1;
    this._curAnim = null;
    this._curFrame = 0;
    this._frameTimer = 0;
    this.frame = 0;
    this.finished = false;

    const img = Resource.getImage(key);
    this._applyImage(img);
    return this;
  }

  _applyImage(img) {
    this._image = img || null;
    if (!img) {
      if (this._reqWidth > 0 && this._reqHeight > 0) {
        this.frameWidth = this._reqWidth;
        this.frameHeight = this._reqHeight;
        this.width = this.frameWidth;
        this.height = this.frameHeight;
        this.origin.make(this.frameWidth * 0.5, this.frameHeight * 0.5);
      }
      return;
    }

    const natW = img.naturalWidth || img.width || 0;
    const natH = img.naturalHeight || img.height || 0;

    if (this._animated && this._reqWidth > 0 && this._reqHeight > 0) {
      this.frameWidth = this._reqWidth;
      this.frameHeight = this._reqHeight;
    } else if (this._reqWidth > 0 && this._reqHeight > 0) {
      this.frameWidth = this._reqWidth;
      this.frameHeight = this._reqHeight;
    } else {
      this.frameWidth = natW;
      this.frameHeight = natH;
    }

    this.width = this.frameWidth;
    this.height = this.frameHeight;
    this.origin.make(this.frameWidth * 0.5, this.frameHeight * 0.5);

    this._cols = this.frameWidth > 0 ? Math.max(1, Math.floor(natW / this.frameWidth)) : 1;
    this._rows = this.frameHeight > 0 ? Math.max(1, Math.floor(natH / this.frameHeight)) : 1;
    this.frames = this._cols * this._rows;
  }

  makeGraphic(width, height, color = 0xFFFFFFFF) {
    this._graphicKey = null;
    this._image = null;
    this._curAnim = null;
    this._curFrame = 0;
    this._frameTimer = 0;
    this.frame = 0;
    this.frames = 1;

    this.frameWidth = width;
    this.frameHeight = height;
    this.width = width;
    this.height = height;
    this.origin.make(width * 0.5, height * 0.5);

    const a = ((color >>> 24) & 0xFF) / 255;
    const r = (color >>> 16) & 0xFF;
    const g = (color >>> 8) & 0xFF;
    const b = color & 0xFF;
    this._fillAlpha = a;
    this._fillColor = `rgb(${r},${g},${b})`;
    return this;
  }

  addAnimation(name, frames, frameRate = 0, looped = true) {
    this._animations[name] = {
      name,
      frames: frames.slice(),
      delay: frameRate > 0 ? 1 / frameRate : 0,
      looped
    };
  }

  play(name, force = false) {
    if (!force && this._curAnim && this._curAnim.name === name && (this._curAnim.looped || !this.finished)) {
      return;
    }
    const anim = this._animations[name];
    if (!anim) return;
    this._curAnim = anim;
    this._curFrame = 0;
    this._frameTimer = 0;
    this.finished = false;
    this.frame = anim.frames.length > 0 ? anim.frames[0] : 0;
  }

  destroyAnims() {
    this._animations = {};
    this._curAnim = null;
    this._curFrame = 0;
    this._frameTimer = 0;
    this.finished = false;
  }

  updateAnimation() {
    const anim = this._curAnim;
    if (anim && anim.delay > 0 && (anim.looped || !this.finished)) {
      this._frameTimer += FlxG.elapsed;
      while (this._frameTimer > anim.delay) {
        this._frameTimer -= anim.delay;
        if (this._curFrame >= anim.frames.length - 1) {
          if (anim.looped) {
            this._curFrame = 0;
          }
          this.finished = true;
        } else {
          this._curFrame++;
        }
        this.frame = anim.frames[this._curFrame];
      }
    }
  }

  postUpdate() {
    this.updateAnimation();
  }

  draw(ctx, camera) {
    if (!this.visible || !this.exists || this.alpha <= 0) return;
    if (this.cameras != null && !this.cameras.includes(camera)) return;

    if (this._graphicKey && !this._image) {
      const img = Resource.getImage(this._graphicKey);
      if (img) this._applyImage(img);
    }

    const clampedAlpha = Math.max(0, Math.min(1, this.alpha));
    ctx.save();
    ctx.globalAlpha *= clampedAlpha;

    const px = this.x - this.offset.x;
    const py = this.y - this.offset.y;

    ctx.translate(px + this.origin.x, py + this.origin.y);
    if (this.angle !== 0) {
      ctx.rotate(this.angle * Math.PI / 180);
    }
    if (this.scale.x !== 1 || this.scale.y !== 1) {
      ctx.scale(this.scale.x, this.scale.y);
    }
    ctx.translate(-this.origin.x, -this.origin.y);

    if (this._customDraw) {
      this._customDraw(ctx);
    } else if (this._image && this.frameWidth > 0 && this.frameHeight > 0) {
      const f = this.frames > 0 ? Math.max(0, Math.min(this.frames - 1, this.frame | 0)) : 0;
      const sx = (f % this._cols) * this.frameWidth;
      const sy = Math.floor(f / this._cols) * this.frameHeight;
      const sw = this.frameWidth;
      const sh = this.frameHeight;

      if ((this.color & 0xFFFFFF) !== 0xFFFFFF) {
        const tinted = getTintedFrame(this._graphicKey, this._image, sx, sy, sw, sh, this.color);
        ctx.drawImage(tinted, 0, 0, sw, sh);
      } else {
        ctx.drawImage(this._image, sx, sy, sw, sh, 0, 0, sw, sh);
      }
    } else if (this._fillColor !== null && this.width > 0 && this.height > 0) {
      ctx.globalAlpha *= this._fillAlpha;
      ctx.fillStyle = this._fillColor;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }
}
