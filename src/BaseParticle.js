import { FlxSprite } from './flixel/index.js';

export class BaseParticle extends FlxSprite {
  constructor(x = 0, y = 0, simpleGraphic = null) {
    super(x, y, simpleGraphic);
  }

  game_update(g) {}

  should_remove(g) {
    return false;
  }

  do_remove(g) {}
}
