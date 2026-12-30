# AGENTS.md - Pinball Hero HTML5 Port

## Project Overview

Direct, source-matching HTML5 port of the original **Pinball Hero**
([spotco/pinballhero](https://github.com/spotco/pinballhero), Ludum Dare 31
ActionScript 3 / Flixel game).

Original read-only source reference: `_source/` (gitignored).

## Tech Stack

- Zero-build static HTML5 + Vanilla ES Modules (`<script type="module" src="src/Main.js">`)
- HTML5 Canvas 2D (`1000 x 500` logical resolution matching `Main.as`, scaled cleanly to fit viewport)
- Thin Flixel-compatible runtime layer in `src/flixel/` (fixed 60 Hz step loop, `FlxG`, `FlxGame`, `FlxState`, `FlxCamera`, `FlxGroup`, `FlxSprite`, `FlxText`, `FlxBar`, `FlxPoint`, `Vector3D`)
- Web Audio API for looping BGM (`menu_bgm.mp3`, `world_bgm.mp3`) and polyphonic SFX, unlocked on first user gesture, with `M` mute toggle
- `localStorage` persistence (`pinballhero_save_v1`) for mute preference and progress stats
- Served locally on port `8101` via `./run.sh` (`python3 -m http.server 8101`)

## Source Mapping (`_source/src/` -> `src/`)

| Original AS3 | HTML5 JS | Notes |
|---|---|---|
| `Main.as`, `Preloader.as` | `index.html`, `src/Main.js` | Asset preload + `FlxGame(1000, 500, MainMenuState)` + `window.__GAME_DEBUG__` |
| `Resource.as` | `src/Resource.js` | Loads all PNGs (`img/`), MP3s (`snd/`), JSON levels (`data/`) |
| `Util.as` | `src/Util.js` | Math, random, key helpers, world/screen mouse, BGM/mute |
| `MainMenuState.as` | `src/MainMenuState.js` | Title screen + blinking start prompt + menu BGM |
| `GameEngineState.as` | `src/GameEngineState.js` | Core gameplay loop, 4 levels, airship transitions, aiming, tilt, camera, pooling |
| `GameEndState.as` | `src/GameEndState.js` | Victory screen ("The End / Thanks for playing!") |
| `GameEngineHUD.as` | `src/GameEngineHUD.js` | Tilt bar (bottom-up crop), tilt text blink, keys UI, castle cutscene bar, game over overlay |
| `BackgroundManager.as` | `src/BackgroundManager.js` | Infinite scrolling 512x512 checkerboard world tiles |
| `ChatManager.as` | `src/ChatManager.js` | Bottom scrolling event log |
| `ScrollText.as` | `src/ScrollText.js` | Typewriter text scroller |
| `CameraFocusEvent.as` | `src/CameraFocusEvent.js` | Timed regular & cutscene camera focus targets |
| `GameObject.as` | `src/GameObject.js` | Base entity with centered positioning & circle collision |
| `PlayerBall.as` | `src/PlayerBall.js` | 4 hero classes (Fighter, Mage, Archer, Knight), combat, celebration, healthbar, ghost |
| `BaseParticle.as`, `particles/RotateFadeParticle.as` | `src/BaseParticle.js`, `src/particles/RotateFadeParticle.js` | Explosions, colored sparkles, HP sparks, question marks, hero ghosts, key popups |
| `geom/Line.as`, `geom/ThickPath.as` | `src/geom/Line.js`, `src/geom/ThickPath.js` | Line intersection bounce physics, wall damage, mountain sprites |
| `enemy/BaseEnemyGameObject.as` | `src/enemy/BaseEnemyGameObject.js` | Enemy combat, AOE, healthbars, gold & explosion drops |
| `enemy/SmallSlimeEnemy.as` | `src/enemy/SmallSlimeEnemy.js` | Generic Slime (4 HP, 3 gold, 1 dmg) |
| `enemy/LargeSlimeEnemy.as` | `src/enemy/LargeSlimeEnemy.js` | Oversized Angry Slime (15 HP, 10 gold, 1 dmg) |
| `enemy/FoxEnemy.as` | `src/enemy/FoxEnemy.js` | Foolish Fox (5 HP, 5 gold, 1 dmg) |
| `enemy/BearEnemy.as` | `src/enemy/BearEnemy.js` | Big Bad Bear (12 HP, 10 gold, 2 dmg) |
| `enemy/DragonEnemy.as` | `src/enemy/DragonEnemy.js` | Super Final Boss Dragon (30 HP, 15 gold, 3 dmg) |
| `gameobjs/Landmark.as` | `src/gameobjs/Landmark.js` | Visit squash/stretch & cooldown regen base |
| `gameobjs/TownLandmark.as` | `src/gameobjs/TownLandmark.js` | Town checkpoint & hero return |
| `gameobjs/CastleLandmark.as` | `src/gameobjs/CastleLandmark.js` | Level goal, 4 unique level cutscenes (Dog, Old Man, Bones, Princess) |
| `gameobjs/InnLandmark.as` | `src/gameobjs/InnLandmark.js` | Full HP heal + HP spark particles |
| `gameobjs/PubLandmark.as` | `src/gameobjs/PubLandmark.js` | Splits hero into 2 heroes at ±45° + sparkles |
| `gameobjs/TreeLandmark.as` | `src/gameobjs/TreeLandmark.js` | Pinball tree bumpers (3 variants) |
| `gameobjs/GateLandmark.as` | `src/gameobjs/GateLandmark.js` | Key-locked wall barrier |
| `gameobjs/KeyGameObject.as` | `src/gameobjs/KeyGameObject.js` | Key pickup |
| `gameobjs/GoldPickup.as` | `src/gameobjs/GoldPickup.js` | Magnetized gold coins |
| `gameobjs/Mountain.as`, `MountainRange.as` | `src/gameobjs/Mountain.js`, `src/gameobjs/MountainRange.js` | Wall mountain visuals with bounce wobble |
| `gameobjs/NextHeroPopup.as` | `src/gameobjs/NextHeroPopup.js` | Gold-until-next-hero speech bubble above active town |
| `gameobjs/PrincessHelpPopup.as` | `src/gameobjs/PrincessHelpPopup.js` | Animated HELP! bubble above castle |
| `gameobjs/CutSceneObject.as` | `src/gameobjs/CutSceneObject.js` | Tutorial graphics & castle cutscene actors |
| `gameobjs/TransitionAirship.as` | `src/gameobjs/TransitionAirship.js` | Level entry & inter-level flying airship + shadow |

### Intentionally Not Ported
- `org/flixel/*` -> Replaced by lean `src/flixel/` Canvas 2D runtime.
- `com/adobe/serialization/*` -> Replaced by native `JSON.parse`.
- `gameobjs/DeathLandmark.as`, `SignLandmark.as`, `RotatingSignLandmark.as`, `PatrollingEnemy.as` -> Unused LD31 prototype classes never referenced in `GameEngineState` or any level JSON.

## Debug Hook (`window.__GAME_DEBUG__`)

Exposed for deterministic Playwright verification:
- `getState()` — returns current state name (`MainMenuState`, `GameEngineState`, `GameEndState`), level index (`0..3`), mode (`MODE_GAME`, `MODE_CASTLE_FINISH_CUTSCENE`, `MODE_AIRSHIP_TRANSITION_TO_NEXT`, `MODE_GAME_OVER`), active balls, queued balls, keys, gold until next ball, tilt count, enemy count, camera focus/zoom, chat text.
- `skipAirship()` — fast-forwards active airship transition to `MODE_GAME`.
- `skipCameraCutscene()` — clears active `PRIORITY_GAMECUTSCENE` camera focus events.
- `gotoLevel(idx)` — jumps to level `0..3` for QA testing.
- `triggerCastleFinish()` — moves/visits the current level's castle to verify cutscene & level transition.
- `triggerGameOver()` — kills all balls to verify Game Over flow.
- `stepFrames(n)` — advances `n` fixed simulation ticks deterministically if needed.

## Running & Testing

```bash
./run.sh   # serves http://127.0.0.1:8101
```
