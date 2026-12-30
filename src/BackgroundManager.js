import { FlxGroup, FlxSprite, FlxG } from './flixel/index.js';
import { Resource } from './Resource.js';

export class BackgroundManager extends FlxGroup {
  static TILE_WID = 512;
  static TILE_HEI = 512;

  constructor(g) {
    super();
    this._game = g;
    this._background_tiles = Object.create(null);
    this._background_keys = [];
    this._pattern = null;
    this._patternImg = null;
    this._patternCtx = null;
  }

  game_update(g) {
    this._game = g;
    this._background_keys = this.get_all_viewed_keys(g);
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
    return tmp;
  }

  draw(ctx, camera) {
    if (!this.visible || !this.exists) return;
    if (this._game && this._game._gamecamera && camera !== this._game._gamecamera) return;

    const img = Resource.getImage(Resource.CHERCKERTILE);
    if (!img) return;

    if (!this._pattern || this._patternImg !== img || this._patternCtx !== ctx) {
      this._pattern = ctx.createPattern(img, 'repeat');
      this._patternImg = img;
      this._patternCtx = ctx;
    }
    if (!this._pattern) return;

    const zoom = Math.max(0.1, camera.zoom || 1);
    const halfW = (FlxG.width * 0.5) / zoom + 256;
    const halfH = (FlxG.height * 0.5) / zoom + 256;
    const shakeX = (camera._fxShakeOffset ? camera._fxShakeOffset.x : 0) / zoom;
    const shakeY = (camera._fxShakeOffset ? camera._fxShakeOffset.y : 0) / zoom;
    const left = Math.floor(camera._focus.x - halfW - Math.abs(shakeX));
    const top = Math.floor(camera._focus.y - halfH - Math.abs(shakeY));
    const width = Math.ceil((halfW + Math.abs(shakeX)) * 2);
    const height = Math.ceil((halfH + Math.abs(shakeY)) * 2);

    ctx.save();
    ctx.fillStyle = this._pattern;
    ctx.fillRect(left, top, width, height);
    ctx.restore();
  }
}
