# PLAN.md - Pinball Hero HTML5 Port Checklist

## Milestone 1: Architecture, Scaffold & Assets
- [x] Survey `_source/` (all AS3 files, PNGs, MP3s, JSON levels, TTF font)
- [x] Copy original runtime assets into `img/`, `snd/`, `data/`, `fonts/`
- [x] Author `AGENTS.md`, `PLAN.md`, `run.sh` (port `8101`)
- [ ] Create `index.html` with viewport-fit styling, `NokiaFC22` `@font-face`, and `original source` link

## Milestone 2: Core Flixel Micro-Runtime & Vertical Slice
- [ ] `src/flixel/` micro-runtime:
  - [ ] `FlxPoint.js`, `Vector3D.js`
  - [ ] `FlxG.js` (60 Hz loop, keys, mouse/touch, screen shake, Web Audio BGM/SFX, save manager)
  - [ ] `FlxCamera.js` (zoom, focusOn, shake directional modes)
  - [ ] `FlxSprite.js` (draw, origin-centered scale/rotate, spritesheet anims, tint, makeGraphic, custom clip draw)
  - [ ] `FlxGroup.js` (members, pooling `getFirstAvailable`, `countLiving`, `setAll`, `sort`)
  - [ ] `FlxText.js` (NokiaFC22 pixel font, word wrap, alignment)
  - [ ] `FlxBar.js` (parent-tracking health bar)
  - [ ] `FlxState.js`, `FlxGame.js`
- [ ] `src/Resource.js` (preload all images, sounds, and JSON levels)
- [ ] `src/Util.js`
- [ ] `src/Main.js` (bootstrap + `window.__GAME_DEBUG__`)
- [ ] `src/MainMenuState.js` (title screen, blinking text, menu BGM, click/key start)
- [ ] `src/GameEndState.js` (ending screen, return to menu)
- [ ] Core geometry & entities:
  - [ ] `src/geom/Line.js`
  - [ ] `src/geom/ThickPath.js`
  - [ ] `src/GameObject.js`
  - [ ] `src/BaseParticle.js`, `src/particles/RotateFadeParticle.js`
  - [ ] `src/CameraFocusEvent.js`
  - [ ] `src/ScrollText.js`
  - [ ] `src/ChatManager.js`
  - [ ] `src/BackgroundManager.js`
  - [ ] `src/PlayerBall.js`

## Milestone 3: Full Game Objects, Enemies, HUD & All 4 Levels
- [ ] Enemies (`src/enemy/`):
  - [ ] `BaseEnemyGameObject.js`
  - [ ] `SmallSlimeEnemy.js`
  - [ ] `LargeSlimeEnemy.js`
  - [ ] `FoxEnemy.js`
  - [ ] `BearEnemy.js`
  - [ ] `DragonEnemy.js`
- [ ] Game Objects (`src/gameobjs/`):
  - [ ] `Landmark.js`
  - [ ] `TownLandmark.js`
  - [ ] `CastleLandmark.js`
  - [ ] `InnLandmark.js`
  - [ ] `PubLandmark.js`
  - [ ] `TreeLandmark.js`
  - [ ] `GateLandmark.js`
  - [ ] `KeyGameObject.js`
  - [ ] `GoldPickup.js`
  - [ ] `Mountain.js`, `MountainRange.js`
  - [ ] `NextHeroPopup.js`
  - [ ] `PrincessHelpPopup.js`
  - [ ] `CutSceneObject.js`
  - [ ] `TransitionAirship.js`
- [ ] `src/GameEngineHUD.js` (tilt bar, tilt text, key counter, castle cutscene UI, game over screen)
- [ ] `src/GameEngineState.js` (all 4 levels, airship intro & transitions, aiming/launch, tilt, combat, gold bonus heroes, game over retry, victory fadeout)

## Milestone 4: Reviewer Verification & QA Polish
- [ ] Zero 404s, zero console errors, zero uncaught exceptions in headless Chromium
- [ ] Visual inspection of screenshots across:
  - [ ] Title screen (`MainMenuState`)
  - [ ] Intro airship arrival over beach
  - [ ] Active gameplay & aiming reticle (`level1.json`)
  - [ ] Combat, healthbars, gold drops, particles, tilt bar
  - [ ] Castle finish cutscenes (levels 1-4: Dog, Old Man, Bones, Princess)
  - [ ] Inter-level airship transition & all 4 levels (including Dragon boss on level 4)
  - [ ] Game Over screen & retry preserving current level
  - [ ] Game End screen & return to title
- [ ] All Reviewer defects fixed and signed off
- [ ] Final clean git status & local commits
