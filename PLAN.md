# PLAN.md - Pinball Hero HTML5 Port Checklist

## Milestone 1: Architecture, Scaffold & Assets
- [x] Survey `_source/` (all AS3 files, PNGs, MP3s, JSON levels, TTF font)
- [x] Copy original runtime assets into `img/`, `snd/`, `data/`, `fonts/`
- [x] Author `AGENTS.md`, `PLAN.md`, `run.sh` (port `8101`)
- [x] Create `index.html` with viewport-fit styling, `NokiaFC22` `@font-face`, and `original source` link

## Milestone 2: Core Flixel Micro-Runtime & Vertical Slice
- [x] `src/flixel/` micro-runtime:
  - [x] `FlxPoint.js`, `Vector3D.js`
  - [x] `FlxG.js` (60 Hz loop, keys, mouse/touch, screen shake, Web Audio BGM/SFX, save manager)
  - [x] `FlxCamera.js` (zoom, focusOn, shake directional modes)
  - [x] `FlxSprite.js` (draw, origin-centered scale/rotate, spritesheet anims, tint, makeGraphic, custom clip draw)
  - [x] `FlxGroup.js` (members, pooling `getFirstAvailable`, `countLiving`, `setAll`, `sort`)
  - [x] `FlxText.js` (NokiaFC22 pixel font, word wrap, alignment)
  - [x] `FlxBar.js` (parent-tracking health bar)
  - [x] `FlxState.js`, `FlxGame.js`
- [x] `src/Resource.js` (preload all images, sounds, and JSON levels)
- [x] `src/Util.js`
- [x] `src/Main.js` (bootstrap + `window.__GAME_DEBUG__`)
- [x] `src/MainMenuState.js` (title screen, blinking text, menu BGM, click/key start)
- [x] `src/GameEndState.js` (ending screen, return to menu)
- [x] Core geometry & entities:
  - [x] `src/geom/Line.js`
  - [x] `src/geom/ThickPath.js`
  - [x] `src/GameObject.js`
  - [x] `src/BaseParticle.js`, `src/particles/RotateFadeParticle.js`
  - [x] `src/CameraFocusEvent.js`
  - [x] `src/ScrollText.js`
  - [x] `src/ChatManager.js`
  - [x] `src/BackgroundManager.js`
  - [x] `src/PlayerBall.js`

## Milestone 3: Full Game Objects, Enemies, HUD & All 4 Levels
- [x] Enemies (`src/enemy/`):
  - [x] `BaseEnemyGameObject.js`
  - [x] `SmallSlimeEnemy.js`
  - [x] `LargeSlimeEnemy.js`
  - [x] `FoxEnemy.js`
  - [x] `BearEnemy.js`
  - [x] `DragonEnemy.js`
- [x] Game Objects (`src/gameobjs/`):
  - [x] `Landmark.js`
  - [x] `TownLandmark.js`
  - [x] `CastleLandmark.js`
  - [x] `InnLandmark.js`
  - [x] `PubLandmark.js`
  - [x] `TreeLandmark.js`
  - [x] `GateLandmark.js`
  - [x] `KeyGameObject.js`
  - [x] `GoldPickup.js`
  - [x] `Mountain.js`, `MountainRange.js`
  - [x] `NextHeroPopup.js`
  - [x] `PrincessHelpPopup.js`
  - [x] `CutSceneObject.js`
  - [x] `TransitionAirship.js`
- [x] `src/GameEngineHUD.js` (tilt bar, tilt text, key counter, castle cutscene UI, game over screen)
- [x] `src/GameEngineState.js` (all 4 levels, airship intro & transitions, aiming/launch, tilt, combat, gold bonus heroes, game over retry, victory fadeout)

## Milestone 4: Reviewer Verification & QA Polish
- [x] Zero 404s, zero console errors, zero uncaught exceptions in headless Chromium
- [x] Visual inspection of screenshots across:
  - [x] Title screen (`MainMenuState`)
  - [x] Intro airship arrival over beach
  - [x] Active gameplay & aiming reticle (`level1.json`)
  - [x] Combat, healthbars, gold drops, particles, tilt bar
  - [x] Castle finish cutscenes (levels 1-4: Dog, Old Man, Bones, Princess)
  - [x] Inter-level airship transition & all 4 levels (including Dragon boss on level 4)
  - [x] Game Over screen & retry preserving current level
  - [x] Game End screen & return to title
- [x] All Reviewer defects fixed and signed off
- [x] Final clean git status & local commits
