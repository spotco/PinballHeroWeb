import { FlxG, FlxPoint, FlxText, Vector3D } from './flixel/index.js';

const SAVE_KEY = 'pinballhero_save_v1';

export class Util {
  static WID = 1000;
  static HEI = 500;

  static DEG_TO_RAD = Math.PI / 180;
  static RAD_TO_DEG = 180 / Math.PI;
  static Z_VEC = new Vector3D(0, 0, 1);
  static FLXPT_ZERO = new FlxPoint(0, 0);

  static MOVE_LEFT = ['A', 'LEFT'];
  static MOVE_RIGHT = ['D', 'RIGHT'];
  static MOVE_UP = ['W', 'UP'];
  static MOVE_DOWN = ['S', 'DOWN'];

  static _virtual_tilts = { up: false, down: false, left: false, right: false };

  static queue_tilt(dir) {
    if (dir && Object.prototype.hasOwnProperty.call(Util._virtual_tilts, dir)) {
      Util._virtual_tilts[dir] = true;
    }
  }

  static consume_tilt(dir) {
    if (!dir || !Object.prototype.hasOwnProperty.call(Util._virtual_tilts, dir)) {
      return false;
    }
    const val = Util._virtual_tilts[dir];
    Util._virtual_tilts[dir] = false;
    return val;
  }

  static clear_tilts() {
    Util._virtual_tilts.up = false;
    Util._virtual_tilts.down = false;
    Util._virtual_tilts.left = false;
    Util._virtual_tilts.right = false;
  }

  static USE_SLOT1 = ['SPACE'];
  static USE_SLOT2 = ['Z'];
  static USE_SLOT3 = ['X'];
  static USE_SLOT4 = ['C'];

  static float_random(min, max) {
    return min + Math.random() * (max - min);
  }

  static int_random(min, max) {
    return Math.floor(Util.float_random(min, max));
  }

  static is_key(k, jp = false) {
    for (let idx = 0; idx < k.length; idx++) {
      const i = k[idx];
      if (jp) {
        if (FlxG.keys.justPressed(i)) {
          return true;
        }
      } else {
        if (FlxG.keys[i]) {
          return true;
        }
      }
    }
    return false;
  }

  static round_dec(numIn, decimalPlaces) {
    const nExp = Math.pow(10, decimalPlaces);
    return Math.round(numIn * nExp) / nExp;
  }

  static sig_n(chk, val = 1) {
    if (chk < 0) return -val;
    return val;
  }

  static d2r(d) {
    return d * (Math.PI / 180);
  }

  static r2d(r) {
    return r * (180 / Math.PI);
  }

  static point_dist(ax, ay, bx, by) {
    return Math.sqrt(Math.pow(by - ay, 2) + Math.pow(bx - ax, 2));
  }

  static pt_dist(x_0, y_0, x_1, y_1) {
    return Math.sqrt(Math.pow(x_1 - x_0, 2) + Math.pow(y_1 - y_0, 2));
  }

  static play_bgm(o) {
    FlxG.playBgm(o, 0.5);
  }

  static mute_toggle() {
    FlxG.toggleMute();
  }

  static lerp_deg(src, dest, amt) {
    const shortest_angle = ((((dest - src) % 360) + 540) % 360) - 180;
    return shortest_angle * amt;
  }

  static _lerp = new FlxPoint(0, 0);
  static lerp_pos(a, b, t) {
    Util._lerp.x = Util.lerp(a.x, b.x, t);
    Util._lerp.y = Util.lerp(a.y, b.y, t);
    return Util._lerp;
  }

  static drp_pos(a, b, div) {
    Util._lerp.x = Util.drp(a.x, b.x, div);
    Util._lerp.y = Util.drp(a.y, b.y, div);
    return Util.copypt(Util._lerp);
  }

  static drp(a, b, div) {
    return a + (b - a) / div;
  }

  static lerp(a, b, t) {
    return a + (b - a) * t;
  }

  static cons_text(x, y, text, color = 0xFFFFFF, font_size = 20, width = 1000) {
    const _score = new FlxText(x, y, width, text);
    _score.size = font_size;
    _score.color = color;
    return _score;
  }

  static _normalized = new Vector3D();
  static normalized(x, y) {
    Util._normalized.x = x;
    Util._normalized.y = y;
    Util._normalized.z = 0;
    Util._normalized.normalize();
    return Util._normalized.clone();
  }

  static _copy = new Vector3D();
  static copy(v) {
    Util._copy.x = v.x;
    Util._copy.y = v.y;
    Util._copy.z = v.z;
    return Util._copy;
  }

  static _flxpt = new FlxPoint();
  static flxpt(x, y) {
    Util._flxpt.x = x;
    Util._flxpt.y = y;
    return Util._flxpt;
  }

  static _flxpt2 = new FlxPoint();
  static flxpt2(x, y) {
    Util._flxpt2.x = x;
    Util._flxpt2.y = y;
    return Util._flxpt2;
  }

  static copypt(pt) {
    return new FlxPoint(pt.x, pt.y);
  }

  static pt_to_flxrotation(facing_x, facing_y) {
    return Math.atan2(facing_y, facing_x) * Util.RAD_TO_DEG;
  }

  static _flxrotation_to_pt = new FlxPoint(0, 0);
  static flxrotation_to_pt(rotation) {
    Util._flxrotation_to_pt.x = Math.cos(Util.DEG_TO_RAD * rotation);
    Util._flxrotation_to_pt.y = Math.sin(Util.DEG_TO_RAD * rotation);
    return Util._flxrotation_to_pt;
  }

  static _right_mouse_down = false;
  static _right_mouse_just_down = false;
  static set_right_mouse_down(t) {
    Util._right_mouse_down = t;
    Util._right_mouse_just_down = t;
  }
  static get_right_mouse_down() {
    return Util._right_mouse_down;
  }
  static get_right_mouse_just_down() {
    const rtv = Util._right_mouse_just_down;
    Util._right_mouse_just_down = false;
    return rtv;
  }

  static sin_lerp(min, max, t) {
    t = t > 1 ? 1 : t;
    t = t < 0 ? 0 : t;
    return Util.lerp(min, max, (-Math.cos(t * Math.PI) + 1) / 2);
  }

  static RIGHT_MOUSE_PRESSED = false;
  static get_is_right_mouse_or_equiv_pressed() {
    return Util.RIGHT_MOUSE_PRESSED || FlxG.keys.SPACE;
  }

  static smouse_x() {
    return FlxG.stage.mouseX;
  }

  static smouse_y() {
    return FlxG.stage.mouseY;
  }

  static wmouse_x() {
    const cam = FlxG.camera;
    if (!cam) return Util.smouse_x();
    return cam._focus.x + (Util.smouse_x() - 500) / cam.zoom;
  }

  static wmouse_y() {
    const cam = FlxG.camera;
    if (!cam) return Util.smouse_y();
    return cam._focus.y + (Util.smouse_y() - 250) / cam.zoom;
  }

  static load_save() {
    const defaults = {
      mute: false,
      highestLevel: 0,
      gamesWon: 0,
      runsStarted: 0
    };
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        mute: typeof parsed.mute === 'boolean' ? parsed.mute : defaults.mute,
        highestLevel: typeof parsed.highestLevel === 'number' ? parsed.highestLevel : defaults.highestLevel,
        gamesWon: typeof parsed.gamesWon === 'number' ? parsed.gamesWon : defaults.gamesWon,
        runsStarted: typeof parsed.runsStarted === 'number' ? parsed.runsStarted : defaults.runsStarted
      };
    } catch (_e) {
      return defaults;
    }
  }

  static save_progress(patch = {}) {
    const cur = Util.load_save();
    const next = { ...cur, ...patch };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(next));
    } catch (_e) {}
    return next;
  }
}
