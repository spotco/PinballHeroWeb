export class Resource {
  // Background
  static GROUNDTILE_1 = 'img/background/groundtile_1.png';
  static CHERCKERTILE = 'img/background/checkertile.png';
  static BEACH_ENTRY = 'img/background/beach_entry.png';

  // Enemies
  static SLIME1 = 'img/character/slime1.png';
  static SLIME2 = 'img/character/slime2.png';
  static FOX = 'img/character/fox_small.png';
  static BEAR = 'img/character/bear.png';
  static DRAGON = 'img/character/dragon.png';

  // Characters
  static PLAYER = 'img/character/Hero1.png';
  static PLAYER_ARCHER = 'img/character/archer.png';
  static PLAYER_KNIGHT = 'img/character/knight.png';
  static PLAYER_WIZARD = 'img/character/wizard.png';
  static PRINCESS = 'img/character/princess.png';
  static OLD_MAN = 'img/character/old_man.png';
  static BONES = 'img/character/bones.png';
  static DOG = 'img/character/dog.png';

  static AIRSHIP = 'img/character/airship.png';
  static AIRSHIP_SHADOW = 'img/character/airship_shadow.png';

  // Map objects
  static TOWN = 'img/mapobj/town.png';
  static CASTLE = 'img/mapobj/castle.png';
  static PRINCESS_HELP = 'img/mapobj/princess_help.png';

  static GATE = 'img/mapobj/gate.png';
  static KEY = 'img/mapobj/key.png';
  static TUTORIAL_LAUNCH = 'img/mapobj/tutorial_launch.png';
  static TUTORIAL_TILT = 'img/mapobj/tutorial_tilt.png';

  // UI
  static AIMRETIC = 'img/ui/aimretic.png';
  static AIMRETIC_EMPTY = 'img/ui/aimretic_empty.png';
  static HUD_TILTTEXT = 'img/ui/hud_tilttext.png';
  static HUD_TILTBAR = 'img/ui/hud_tiltbar.png';
  static HUD_TILTBAR_EMPTY = 'img/ui/hud_tiltbar_empty.png';
  static HUD_TILTBAR_FULL = 'img/ui/hud_tiltbar_full.png';
  static NEXTHERO_POPUP = 'img/ui/nexthero_popup.png';
  static CHAT_COVER = 'img/ui/chat_cover.png';
  static CASTLE_FINISH_COVER = 'img/ui/castle_finish_cover.png';

  static PUB = 'img/mapobj/Guild.png';
  static INN = 'img/mapobj/inn.png';
  static SIGN = 'img/mapobj/town.png';
  static TREEBUMPER = 'img/mapobj/treebumper.png';
  static TREEBUMPER2 = 'img/mapobj/treebumper2.png';
  static TREEBUMPER3 = 'img/mapobj/treebumper3.png';

  // Effects
  static QUESTION = 'img/effects/question.png';
  static EXPLOSION = 'img/effects/explosion.png';
  static HEROGHOST = 'img/character/ghost.png';
  static SPARKLE = 'img/effects/star.png';
  static HP_SPARK = 'img/effects/hp_spark.png';

  // Mountains
  static MOUNTAIN_SMALL = 'img/background/mountain_small.png';
  static MOUNTAIN_MED = 'img/background/mountain.png';
  static MOUNTAIN_BIG = 'img/background/mountain_large.png';

  // Collectibles & Screens
  static GOLD = 'img/mapobj/gold.png';
  static TITLE_SCREEN = 'img/ui/title_screen.png';
  static TITLE_TEXT = 'img/ui/title_text.png';
  static GAMEOVER_SCREEN = 'img/ui/gameover_screen.png';

  // Levels
  static LEVEL1_DATA = 'data/level1.json';
  static LEVEL2_DATA = 'data/level2.json';
  static LEVEL3_DATA = 'data/level3.json';
  static LEVEL4_DATA = 'data/level4.json';
  static LEVELTEST_DATA = 'data/test.json';

  // BGM
  static BGM_WORLD = 'snd/world_bgm.mp3';
  static BGM_MENU = 'snd/menu_bgm.mp3';

  // SFX
  static SFX_GAMEOVER = 'snd/gameover.mp3';
  static SFX_POWERUP = 'snd/powerup.mp3';
  static SFX_COLLECT_1 = 'snd/sfx_bone_1.mp3';
  static SFX_EXPLOSION = 'snd/sfx_explosion.mp3';
  static SFX_HIT = 'snd/sfx_hit.mp3';
  static SFX_ROCKBREAK = 'snd/sfx_rockbreak.mp3';
  static SFX_SPIN = 'snd/sfx_spin.mp3';
  static SFX_BULLET2 = 'snd/shoot_orca.mp3';
  static SFX_BULLET3 = 'snd/shoot1.mp3';
  static SFX_BULLET4 = 'snd/shoot2.mp3';
  static SFX_BOSS_ENTER = 'snd/sfx_boss_enter.mp3';
  static SFX_JUMP = 'snd/sfx_jump.mp3';

  static _images = new Map();
  static _levels = new Map();
  static _soundRaw = new Map();
  static _soundDecoded = new Map();
  static _soundDecoding = new Map();

  static _IMAGE_PATHS = [
    Resource.GROUNDTILE_1,
    Resource.CHERCKERTILE,
    Resource.BEACH_ENTRY,
    Resource.SLIME1,
    Resource.SLIME2,
    Resource.FOX,
    Resource.BEAR,
    Resource.DRAGON,
    Resource.PLAYER,
    Resource.PLAYER_ARCHER,
    Resource.PLAYER_KNIGHT,
    Resource.PLAYER_WIZARD,
    Resource.PRINCESS,
    Resource.OLD_MAN,
    Resource.BONES,
    Resource.DOG,
    Resource.AIRSHIP,
    Resource.AIRSHIP_SHADOW,
    Resource.TOWN,
    Resource.CASTLE,
    Resource.PRINCESS_HELP,
    Resource.GATE,
    Resource.KEY,
    Resource.TUTORIAL_LAUNCH,
    Resource.TUTORIAL_TILT,
    Resource.AIMRETIC,
    Resource.AIMRETIC_EMPTY,
    Resource.HUD_TILTTEXT,
    Resource.HUD_TILTBAR,
    Resource.HUD_TILTBAR_EMPTY,
    Resource.HUD_TILTBAR_FULL,
    Resource.NEXTHERO_POPUP,
    Resource.CHAT_COVER,
    Resource.CASTLE_FINISH_COVER,
    Resource.PUB,
    Resource.INN,
    Resource.TREEBUMPER,
    Resource.TREEBUMPER2,
    Resource.TREEBUMPER3,
    Resource.QUESTION,
    Resource.EXPLOSION,
    Resource.HEROGHOST,
    Resource.SPARKLE,
    Resource.HP_SPARK,
    Resource.MOUNTAIN_SMALL,
    Resource.MOUNTAIN_MED,
    Resource.MOUNTAIN_BIG,
    Resource.GOLD,
    Resource.TITLE_SCREEN,
    Resource.TITLE_TEXT,
    Resource.GAMEOVER_SCREEN
  ];

  static _LEVEL_PATHS = [
    Resource.LEVEL1_DATA,
    Resource.LEVEL2_DATA,
    Resource.LEVEL3_DATA,
    Resource.LEVEL4_DATA,
    Resource.LEVELTEST_DATA
  ];

  static _SOUND_PATHS = [
    Resource.BGM_WORLD,
    Resource.BGM_MENU,
    Resource.SFX_GAMEOVER,
    Resource.SFX_POWERUP,
    Resource.SFX_COLLECT_1,
    Resource.SFX_EXPLOSION,
    Resource.SFX_HIT,
    Resource.SFX_ROCKBREAK,
    Resource.SFX_SPIN,
    Resource.SFX_BULLET2,
    Resource.SFX_BULLET3,
    Resource.SFX_BULLET4,
    Resource.SFX_BOSS_ENTER,
    Resource.SFX_JUMP
  ];

  static getImage(key) {
    return Resource._images.get(key) || null;
  }

  static getLevel(key) {
    if (key && typeof key === 'object') return key;
    return Resource._levels.get(key) || null;
  }

  static getSoundArrayBuffer(key) {
    return Resource._soundRaw.get(key) || null;
  }

  static getSoundBuffer(key, audioCtx) {
    if (!audioCtx) return Promise.resolve(null);
    if (Resource._soundDecoded.has(key)) {
      return Promise.resolve(Resource._soundDecoded.get(key));
    }
    if (Resource._soundDecoding.has(key)) {
      return Resource._soundDecoding.get(key);
    }

    const raw = Resource._soundRaw.get(key);
    if (!raw) return Promise.resolve(null);

    const p = audioCtx.decodeAudioData(raw.slice(0))
      .then((decoded) => {
        Resource._soundDecoded.set(key, decoded);
        Resource._soundDecoding.delete(key);
        return decoded;
      })
      .catch(() => {
        Resource._soundDecoding.delete(key);
        return null;
      });

    Resource._soundDecoding.set(key, p);
    return p;
  }

  static async loadAll(onProgress = null) {
    const imgPaths = Array.from(new Set(Resource._IMAGE_PATHS));
    const levelPaths = Array.from(new Set(Resource._LEVEL_PATHS));
    const soundPaths = Array.from(new Set(Resource._SOUND_PATHS));

    const total = imgPaths.length + levelPaths.length + soundPaths.length;
    let loaded = 0;

    const tick = () => {
      loaded++;
      if (onProgress) {
        onProgress(loaded, total);
      }
    };

    const imagePromises = imgPaths.map((path) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        Resource._images.set(path, img);
        tick();
        resolve(img);
      };
      img.onerror = () => {
        reject(new Error(`Failed to load image: ${path}`));
      };
      img.src = path;
    }));

    const levelPromises = levelPaths.map((path) =>
      fetch(path)
        .then((res) => {
          if (!res.ok) throw new Error(`Failed to load level: ${path} (${res.status})`);
          return res.json();
        })
        .then((json) => {
          Resource._levels.set(path, json);
          tick();
          return json;
        })
    );

    const soundPromises = soundPaths.map((path) =>
      fetch(path)
        .then((res) => {
          if (!res.ok) throw new Error(`Failed to load sound: ${path} (${res.status})`);
          return res.arrayBuffer();
        })
        .then((buf) => {
          Resource._soundRaw.set(path, buf);
          tick();
          return buf;
        })
        .catch(() => {
          tick();
          return null;
        })
    );

    // Best-effort font preload without blocking boot if FontFace API unavailable
    const fontPromise = (typeof document !== 'undefined' && document.fonts && document.fonts.load)
      ? document.fonts.load('16px "NokiaFC22"').catch(() => {})
      : Promise.resolve();

    await Promise.all([
      ...imagePromises,
      ...levelPromises,
      ...soundPromises,
      fontPromise
    ]);
  }
}
