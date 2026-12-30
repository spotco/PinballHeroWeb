import { BaseParticle } from '../BaseParticle.js';
import { Resource } from '../Resource.js';

export class RotateFadeParticle extends BaseParticle {
  constructor() {
    super();
    this._vx = 0;
    this._vy = 0;
    this._vr = 0;
    this._ct = 0;

    this._has_played_sfx = false;
    this._initial_alpha = 1;
    this._final_alpha = 0;
    this._delay = 0;
    this._ctspeed = 0.1;

    this._loaded_resc = null;
  }

  init(x, y, graphic = null) {
    if (graphic === Resource.HEROGHOST) {
      this.loadGraphic(Resource.HEROGHOST, true, false, 26, 40);
      this.addAnimation('play', [0, 1, 2, 3], 7);
      this.play('play');
      this._loaded_resc = Resource.HEROGHOST;
    } else {
      if (graphic == null) {
        graphic = Resource.EXPLOSION;
      }
      if (this._loaded_resc !== graphic) {
        this.loadGraphic(graphic);
        this._loaded_resc = graphic;
      }
    }

    this.reset(x, y);
    this._ct = 0;
    this.alpha = 1;
    this.scale.x = 1;
    this.scale.y = 1;
    this._has_played_sfx = false;
    this._vx = 0;
    this._vy = 0;
    this._initial_alpha = 1;
    this._final_alpha = 0;
    this._vr = 0;
    this._delay = 0;
    this._ctspeed = 0.1;
    this.color = 0xFFFFFF;
    this.angle = 0;
    return this;
  }

  ghost_anim() {
    return this;
  }

  p_set_color(color) {
    this.color = color;
    return this;
  }

  p_set_velocity(vx, vy) {
    this._vx = vx;
    this._vy = vy;
    return this;
  }

  p_set_vr(vr) {
    this._vr = vr;
    return this;
  }

  p_set_scale(s) {
    this.set_scale(s);
    return this;
  }

  p_final_scale(s) {
    return this;
  }

  p_set_alpha(initial, finals) {
    this._initial_alpha = initial;
    this._final_alpha = finals;
    return this;
  }

  p_set_delay(ct) {
    this._delay = ct;
    return this;
  }

  p_set_ctspeed(ctspd) {
    this._ctspeed = ctspd;
    return this;
  }

  game_update(g) {
    if (this._delay > 0) {
      this._delay--;
      this.alpha = 0;
      return;
    } else {
      this.alpha = this._initial_alpha + (this._final_alpha - this._initial_alpha) * this._ct;
    }
    if (!this._has_played_sfx) {
      this._has_played_sfx = true;
    }

    this.angle += this._vr;
    this.x += this._vx;
    this.y += this._vy;

    this._ct += this._ctspeed;
  }

  should_remove(g) {
    return this._ct >= 1;
  }

  do_remove(g) {
    this.kill();
  }
}
