import { FlxGroup, FlxSprite, FlxG } from './flixel/index.js';
import { Resource } from './Resource.js';

export class BackgroundManager extends FlxGroup {
  static TILE_WID = 512;
  static TILE_HEI = 512;

  constructor(g) {
    super();
    this._background_tiles = Object.create(null);
    this._background_keys = [];
  }

  game_update(g) {
    const keys = this.get_all_viewed_keys(g);
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      const parts = key.split('_');
      const xc = Number(parts[0]) * BackgroundManager.TILE_WID;
      const yc = Number(parts[1]) * BackgroundManager.TILE_HEI;
      if (this._background_tiles[key] == null) {
        this._background_tiles[key] = this.cons_tile(xc, yc, g);
      }
      if (this._background_keys.indexOf(key) === -1) {
        this._background_keys.push(key);
      }
      const spr = this._background_tiles[key];
      if (!spr.alive) {
        spr.revive();
      }
    }

    for (let i = this._background_keys.length - 1; i >= 0; i--) {
      const key = this._background_keys[i];
      const sprite = this._background_tiles[key];
      if (keys.indexOf(key) === -1) {
        this._background_keys.splice(i, 1);
        sprite.kill();
      }
    }
  }

  get_all_viewed_keys(g) {
    const center_x = FlxG.camera._focus.x;
    const center_y = FlxG.camera._focus.y;

    const view_rect = {
      x1: center_x - 1500,
      y1: center_y - 1000,
      x2: center_x + 1500,
      y2: center_y + 1000
    };

    const rtv = [];
    const TILE_WID = BackgroundManager.TILE_WID;
    const TILE_HEI = BackgroundManager.TILE_HEI;

    const startX = Math.floor(view_rect.x1 / TILE_WID) * TILE_WID - TILE_WID;
    const startY = Math.floor(view_rect.y1 / TILE_HEI) * TILE_HEI - TILE_HEI;

    for (let x = startX; x < view_rect.x2; x += TILE_WID) {
      for (let y = startY; y < view_rect.y2; y += TILE_HEI) {
        const xk = Math.round(x / TILE_WID);
        const yk = Math.round(y / TILE_HEI);
        rtv.push(this.background_tile_key(xk, yk));
      }
    }

    return rtv;
  }

  background_tile_key(x, y) {
    return `${x}_${y}`;
  }

  cons_tile(x, y, g) {
    const tmp = new FlxSprite(x, y, Resource.CHERCKERTILE);
    tmp.cameras = [g._gamecamera];
    this.add(tmp);
    return tmp;
  }
}
