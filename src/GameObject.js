import { FlxSprite, FlxPoint } from './flixel/index.js';
import { Util } from './Util.js';

export class GameObject extends FlxSprite {
  constructor(x = 0, y = 0, simpleGraphic = null) {
    super(x, y, simpleGraphic);
    this._level = 0;
  }

  game_update(g) {}

  get_center() {
    return new FlxPoint(this.x + this.width / 2, this.y + this.height / 2);
  }

  set_centered_position(x, y) {
    const centre = this.get_center();
    const off = new FlxPoint(centre.x - this.x, centre.y - this.y);
    this.set_position(x - off.x, y - off.y);
    return this;
  }

  is_hit_game_object(other) {
    const c1 = this.get_center();
    const c2 = other.get_center();
    return Util.point_dist(c1.x, c1.y, c2.x, c2.y) < (this.width + other.width) / 2;
  }

  should_remove(g) {
    return false;
  }

  do_remove(g) {
    this.kill();
  }
}
