import { FlxSprite } from './FlxSprite.js';

export class FlxText extends FlxSprite {
  constructor(x = 0, y = 0, width = 100, text = '') {
    super(x, y);
    this.width = width;
    this.height = 0;
    this.text = text;
    this.size = 8;
    this.color = 0xFFFFFF;
    this.alignment = 'left';
    this.font = 'NokiaFC22';
  }

  setFormat(font = null, size = 8, color = 0xFFFFFF, alignment = null) {
    if (font != null) this.font = font;
    this.size = size;
    this.color = color;
    if (alignment != null) this.alignment = alignment;
    return this;
  }

  draw(ctx, camera) {
    if (!this.visible || !this.exists || this.alpha <= 0) return;
    if (this.cameras != null && !this.cameras.includes(camera)) return;

    const str = this.text == null ? '' : String(this.text);
    if (str.length === 0) return;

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

    ctx.font = `${this.size}px "${this.font}", monospace`;
    ctx.textBaseline = 'top';
    const rgb = this.color & 0xFFFFFF;
    ctx.fillStyle = `#${rgb.toString(16).padStart(6, '0')}`;

    let drawX = 0;
    if (this.alignment === 'center') {
      ctx.textAlign = 'center';
      drawX = this.width * 0.5;
    } else if (this.alignment === 'right') {
      ctx.textAlign = 'right';
      drawX = this.width;
    } else {
      ctx.textAlign = 'left';
      drawX = 0;
    }

    const maxW = this.width > 0 ? this.width : Infinity;
    const paragraphs = str.split('\n');
    const lines = [];

    for (let p = 0; p < paragraphs.length; p++) {
      const para = paragraphs[p];
      if (para === '') {
        lines.push('');
        continue;
      }
      const words = para.split(' ');
      let current = words[0];
      for (let w = 1; w < words.length; w++) {
        const candidate = `${current} ${words[w]}`;
        if (ctx.measureText(candidate).width <= maxW) {
          current = candidate;
        } else {
          lines.push(current);
          current = words[w];
        }
      }
      lines.push(current);
    }

    const lineHeight = Math.round(this.size * 1.25);
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], drawX, i * lineHeight);
    }
    this.height = lines.length * lineHeight;

    ctx.restore();
  }
}
