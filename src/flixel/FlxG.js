import { Resource } from '../Resource.js';

const SAVE_KEY = 'pinballhero_save_v1';

const KEY_NAMES = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
  'ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE',
  'UP', 'DOWN', 'LEFT', 'RIGHT', 'SPACE', 'ENTER', 'ESCAPE', 'SHIFT', 'CONTROL'
];

class KeyManager {
  constructor() {
    this._held = Object.create(null);
    this._justPressed = Object.create(null);
    this._pendingJustPressed = Object.create(null);
    for (const k of KEY_NAMES) {
      this[k] = false;
      this._held[k] = false;
    }
  }

  _onKeyDown(name) {
    if (!name) return;
    if (!this._held[name]) {
      this._pendingJustPressed[name] = true;
    }
    this._held[name] = true;
    this[name] = true;
  }

  _onKeyUp(name) {
    if (!name) return;
    this._held[name] = false;
    this[name] = false;
  }

  _update() {
    this._justPressed = this._pendingJustPressed;
    this._pendingJustPressed = Object.create(null);
  }

  _reset() {
    for (const k of Object.keys(this._held)) {
      this._held[k] = false;
      this[k] = false;
    }
    this._justPressed = Object.create(null);
    this._pendingJustPressed = Object.create(null);
  }

  justPressed(name) {
    return !!this._justPressed[name];
  }

  pressed(name) {
    return !!this._held[name];
  }

  any() {
    for (const k of Object.keys(this._held)) {
      if (this._held[k]) return true;
    }
    for (const k of Object.keys(this._justPressed)) {
      if (this._justPressed[k]) return true;
    }
    return false;
  }
}

class MouseManager {
  constructor() {
    this.screenX = 500;
    this.screenY = 250;
    this._down = false;
    this._justPressed = false;
    this._justReleased = false;
    this._pendingJustPressed = false;
    this._pendingJustReleased = false;
  }

  _onDown(x, y) {
    if (typeof x === 'number') this.screenX = x;
    if (typeof y === 'number') this.screenY = y;
    if (!this._down) {
      this._pendingJustPressed = true;
    }
    this._down = true;
  }

  _onMove(x, y) {
    if (typeof x === 'number') this.screenX = x;
    if (typeof y === 'number') this.screenY = y;
  }

  _onUp(x, y) {
    if (typeof x === 'number') this.screenX = x;
    if (typeof y === 'number') this.screenY = y;
    if (this._down) {
      this._pendingJustReleased = true;
    }
    this._down = false;
  }

  _onCancel() {
    this._down = false;
  }

  _update() {
    this._justPressed = this._pendingJustPressed;
    this._pendingJustPressed = false;
    this._justReleased = this._pendingJustReleased;
    this._pendingJustReleased = false;
  }

  _clearTransient() {
    this._justPressed = false;
    this._justReleased = false;
    this._pendingJustPressed = false;
    this._pendingJustReleased = false;
  }

  _reset() {
    this._down = false;
    this._clearTransient();
  }

  pressed() {
    return this._down || this._justPressed;
  }

  justPressed() {
    return this._justPressed;
  }

  justReleased() {
    return this._justReleased;
  }
}

export class FlxG {
  static width = 1000;
  static height = 500;
  static elapsed = 1 / 60;
  static visualDebug = false;
  static mute = false;
  static bgColor = 0xFF000000;

  static camera = null;
  static cameras = [];
  static _game = null;

  static keys = new KeyManager();
  static mouse = new MouseManager();

  static stage = {
    get mouseX() {
      return FlxG.mouse.screenX;
    },
    get mouseY() {
      return FlxG.mouse.screenY;
    },
    get stageWidth() {
      return FlxG.width;
    },
    get stageHeight() {
      return FlxG.height;
    }
  };

  static _audioCtx = null;
  static _curBgmKey = null;
  static _curBgmVolume = 0.5;
  static _bgmSource = null;
  static _bgmGain = null;
  static _bgmRequestId = 0;
  static _muteListeners = [];
  static _screenTapped = false;
  static _pendingScreenTap = false;

  static triggerScreenTap() {
    FlxG._pendingScreenTap = true;
  }

  static screenTapped() {
    return FlxG._screenTapped;
  }

  static _updateScreenTap() {
    FlxG._screenTapped = FlxG._pendingScreenTap;
    FlxG._pendingScreenTap = false;
  }

  static _clearScreenTap() {
    FlxG._screenTapped = false;
    FlxG._pendingScreenTap = false;
  }

  static onMuteChange(fn) {
    if (typeof fn === 'function' && !FlxG._muteListeners.includes(fn)) {
      FlxG._muteListeners.push(fn);
    }
  }

  static resetCameras(cam) {
    FlxG.cameras.length = 0;
    if (cam) {
      FlxG.cameras.push(cam);
      FlxG.camera = cam;
    } else {
      FlxG.camera = null;
    }
  }

  static addCamera(cam) {
    if (cam && !FlxG.cameras.includes(cam)) {
      FlxG.cameras.push(cam);
      if (!FlxG.camera) {
        FlxG.camera = cam;
      }
    }
    return cam;
  }

  static shake(intensity = 0.05, duration = 0.5, onComplete = null, force = true, direction = 0) {
    if (FlxG.camera) {
      FlxG.camera.shake(intensity, duration, onComplete, force, direction);
    }
  }

  static random() {
    return Math.random();
  }

  static _ensureAudioContext() {
    if (FlxG._audioCtx) return FlxG._audioCtx;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      FlxG._audioCtx = new AudioCtx();
    } catch (_e) {
      return null;
    }
    return FlxG._audioCtx;
  }

  static unlockAudio() {
    const ctx = FlxG._ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (!FlxG.mute && FlxG._curBgmKey && !FlxG._bgmSource) {
          FlxG._startBgmNow(FlxG._curBgmKey, FlxG._curBgmVolume);
        }
      }).catch(() => {});
    } else if (ctx.state === 'running') {
      if (!FlxG.mute && FlxG._curBgmKey && !FlxG._bgmSource) {
        FlxG._startBgmNow(FlxG._curBgmKey, FlxG._curBgmVolume);
      }
    }
  }

  static _stopBgmSource() {
    FlxG._bgmRequestId++;
    if (FlxG._bgmSource) {
      try {
        FlxG._bgmSource.stop();
        FlxG._bgmSource.disconnect();
      } catch (_e) {}
      FlxG._bgmSource = null;
    }
    if (FlxG._bgmGain) {
      try {
        FlxG._bgmGain.disconnect();
      } catch (_e) {}
      FlxG._bgmGain = null;
    }
  }

  static _startBgmNow(soundKey, volume) {
    const ctx = FlxG._ensureAudioContext();
    if (!ctx || ctx.state !== 'running') return;

    FlxG._stopBgmSource();
    const reqId = ++FlxG._bgmRequestId;

    Resource.getSoundBuffer(soundKey, ctx).then((buffer) => {
      if (!buffer) return;
      if (reqId !== FlxG._bgmRequestId) return;
      if (FlxG.mute || FlxG._curBgmKey !== soundKey) return;
      if (ctx.state !== 'running') return;

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const gain = ctx.createGain();
      gain.gain.value = volume;

      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);

      FlxG._bgmSource = src;
      FlxG._bgmGain = gain;
    }).catch(() => {});
  }

  static playBgm(soundKey, volume = 0.5) {
    if (!soundKey) return;
    if (FlxG._curBgmKey === soundKey && FlxG._bgmSource && !FlxG.mute) {
      if (FlxG._bgmGain) {
        FlxG._bgmGain.gain.value = volume;
      }
      FlxG._curBgmVolume = volume;
      return;
    }
    FlxG._curBgmKey = soundKey;
    FlxG._curBgmVolume = volume;

    if (FlxG.mute) {
      FlxG._stopBgmSource();
      return;
    }

    const ctx = FlxG._ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === 'running') {
      FlxG._startBgmNow(soundKey, volume);
    } else if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (!FlxG.mute && FlxG._curBgmKey === soundKey && !FlxG._bgmSource) {
          FlxG._startBgmNow(soundKey, volume);
        }
      }).catch(() => {});
    }
  }

  static play(soundKey, volume = 1.0) {
    if (FlxG.mute || !soundKey) return;
    const ctx = FlxG._ensureAudioContext();
    if (!ctx) return;

    const doPlay = () => {
      if (FlxG.mute || ctx.state !== 'running') return;
      Resource.getSoundBuffer(soundKey, ctx).then((buffer) => {
        if (!buffer || FlxG.mute || ctx.state !== 'running') return;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const gain = ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start(0);
      }).catch(() => {});
    };

    if (ctx.state === 'running') {
      doPlay();
    } else if (ctx.state === 'suspended') {
      ctx.resume().then(doPlay).catch(() => {});
    }
  }

  static setMute(muted) {
    FlxG.mute = !!muted;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      const data = raw ? JSON.parse(raw) : {};
      data.mute = FlxG.mute;
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (_e) {}

    if (FlxG.mute) {
      FlxG._stopBgmSource();
    } else if (FlxG._curBgmKey) {
      FlxG.unlockAudio();
      FlxG._startBgmNow(FlxG._curBgmKey, FlxG._curBgmVolume);
    }

    for (let i = 0; i < FlxG._muteListeners.length; i++) {
      try {
        FlxG._muteListeners[i](FlxG.mute);
      } catch (_e) {}
    }
  }

  static toggleMute() {
    FlxG.setMute(!FlxG.mute);
  }

  static switchState(newState) {
    if (FlxG._game) {
      FlxG._game.requestStateSwitch(newState);
    }
  }
}
