import { FlxPoint, FlxG } from '../flixel/index.js';
import { Line } from './Line.js';
import { Util } from '../Util.js';
import { Resource } from '../Resource.js';
import { Mountain } from '../gameobjs/Mountain.js';

export class ThickPath {
  constructor(nodes, Thickness) {
    this.nodes = nodes || [];
    this.thickness = Thickness;
    this._level = 0;
    this._on_trigger = null;
    this._active = true;
    this._imgs_group = null;
  }

  bounceCollision(particle, g) {
    if (!this._active) return false;

    const cx = particle.x + particle.width / 2;
    const cy = particle.y + particle.height / 2;
    const nextParticle = new FlxPoint(
      cx + particle.velocity.x,
      cy + particle.velocity.y
    );
    const playerPath = new Line(new FlxPoint(cx, cy), nextParticle);

    const collisions = [];
    const collideLines = [];

    for (let i = 0; i < this.nodes.length - 1; i++) {
      const curr = this.nodes[i];
      const next = this.nodes[i + 1];

      const wallLine = new Line(curr, next);
      const collide = Line.getIntersection(wallLine, playerPath);
      if (collide) {
        collisions.push(collide);
        collideLines.push(wallLine);
      }
    }

    let closest = Number.POSITIVE_INFINITY;
    let collisionLine = null;
    let collisionPt = null;
    for (let c = 0; c < collisions.length; c++) {
      const point = collisions[c];
      const dx = point.x - cx;
      const dy = point.y - cy;
      const dist = dx * dx + dy * dy;

      if (dist < closest) {
        closest = dist;
        collisionLine = collideLines[c];
        collisionPt = point;
      }
    }

    if (collisionLine) {
      if (this._on_trigger != null) {
        const rtv = this._on_trigger._on_trigger(g);
        if (rtv) return false;
      }

      const rad = -playerPath.getRadians() + 2 * collisionLine.getRadians();
      const d = Util.point_dist(0, 0, particle.velocity.x, particle.velocity.y);
      particle.velocity.x = d * Math.cos(rad);
      particle.velocity.y = d * Math.sin(rad);

      if (g._player_balls.countLiving() === 1) {
        FlxG.shake(0.001, 0.1);
      }

      if (particle._isPlayerBall || typeof particle._invuln_ct === 'number') {
        const player = particle;
        if (player._invuln_ct <= 0) {
          player._hitpoints--;
          player._invuln_ct = 5;
        }
        player.velocity.x *= 0.8;
        player.velocity.y *= 0.8;
        FlxG.play(Resource.SFX_JUMP);
      }

      if (this._imgs_group != null) {
        for (let i = 0; i < this._imgs_group.length; i++) {
          const mtn = this._imgs_group.members[i];
          if (mtn && typeof mtn.hit === 'function') {
            mtn.hit(collisionPt.x, collisionPt.y);
          }
        }
      }
      return true;
    }
    return false;
  }

  getExtendedSurface(curr, next) {
    const wallRadians = new Line(curr, next).getRadians() + Math.PI / 2;
    const wallDiffX = this.thickness * Math.cos(wallRadians);
    const wallDiffY = this.thickness * Math.sin(wallRadians);

    return new Line(
      new FlxPoint(curr.x + wallDiffX, curr.y + wallDiffY),
      new FlxPoint(next.x + wallDiffX, next.y + wallDiffY)
    );
  }

  createSprites(g) {
    this._imgs_group = g;
    for (let i = 0; i < this.nodes.length - 1; i++) {
      let curr = this.nodes[i];
      let next = this.nodes[i + 1];

      const ext = this.getExtendedSurface(curr, next);
      curr = new FlxPoint((curr.x + ext.start.x) / 2, (curr.y + ext.start.y) / 2);
      next = new FlxPoint((next.x + ext.end.x) / 2, (next.y + ext.end.y) / 2);

      if (next.y < curr.y) {
        const temp = curr;
        curr = next;
        next = temp;
      }

      const rad = Math.atan2(next.y - curr.y, next.x - curr.x);

      let LENGTH = 30;
      let dx = LENGTH * Math.cos(rad);
      let dy = LENGTH * Math.sin(rad);

      let cx = curr.x;
      let cy = curr.y;

      let lengthLeft = Util.point_dist(curr.x, curr.y, next.x, next.y) - LENGTH / 2;
      while (lengthLeft > 0) {
        const tmp = new Mountain(cx + Util.float_random(-10, 10), cy + Util.float_random(-10, 10));
        tmp.cameras = g.cameras;
        g.add(tmp);

        cx += dx;
        cy += dy;

        LENGTH = Math.floor(Util.float_random(10, 40));
        dx = LENGTH * Math.cos(rad);
        dy = LENGTH * Math.sin(rad);

        lengthLeft -= LENGTH;
      }
    }
  }

  drawDebug(ctx) {
    if (!ctx) return;
    ctx.save();
    for (let i = 0; i < this.nodes.length - 1; i++) {
      const curr = this.nodes[i];
      const next = this.nodes[i + 1];
      const ext = this.getExtendedSurface(curr, next);

      ctx.beginPath();
      ctx.moveTo(curr.x, curr.y);
      ctx.lineTo(next.x, next.y);
      ctx.lineTo(ext.end.x, ext.end.y);
      ctx.lineTo(ext.start.x, ext.start.y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#000000';
      ctx.stroke();
    }
    ctx.restore();
  }
}
