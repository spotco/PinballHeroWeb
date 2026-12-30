import { FlxGame, FlxG } from './flixel/index.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { MainMenuState } from './MainMenuState.js';
import { GameEngineState } from './GameEngineState.js';
import { PlayerBall } from './PlayerBall.js';
import { BaseEnemyGameObject } from './enemy/BaseEnemyGameObject.js';
import { CastleLandmark } from './gameobjs/CastleLandmark.js';

const MODE_NAMES = [
	'MODE_GAME',
	'MODE_CASTLE_FINISH_CUTSCENE',
	'MODE_AIRSHIP_TRANSITION_TO_NEXT',
	'MODE_GAME_OVER'
];

function drawLoadingScreen(ctx, loaded, total, errorMsg = null) {
	const w = 1000;
	const h = 500;
	ctx.fillStyle = '#0d0d12';
	ctx.fillRect(0, 0, w, h);

	ctx.fillStyle = '#ffffff';
	ctx.font = '28px "NokiaFC22", monospace';
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.fillText('PINBALL HERO', w / 2, h / 2 - 48);

	if (errorMsg) {
		ctx.fillStyle = '#ff6666';
		ctx.font = '14px monospace';
		ctx.fillText(errorMsg, w / 2, h / 2 + 10);
		return;
	}

	const pct = total > 0 ? Math.max(0, Math.min(1, loaded / total)) : 0;
	const barW = 360;
	const barH = 18;
	const barX = (w - barW) / 2;
	const barY = h / 2 - barH / 2 + 6;

	ctx.strokeStyle = '#666680';
	ctx.lineWidth = 2;
	ctx.strokeRect(barX, barY, barW, barH);

	ctx.fillStyle = '#71dd55';
	ctx.fillRect(barX + 2, barY + 2, Math.max(0, (barW - 4) * pct), barH - 4);

	ctx.fillStyle = '#aaaacc';
	ctx.font = '14px "NokiaFC22", monospace';
	ctx.fillText(`Loading... ${Math.round(pct * 100)}%`, w / 2, barY + 40);
}

function attachDebugAPI(game) {
	window.__GAME_DEBUG__ = {
		getState() {
			const s = game._state;
			const stateName = s ? s.constructor.name : null;
			const isGame = s instanceof GameEngineState;
			let enemiesAlive = 0;
			if (isGame && s._game_objects) {
				for (let i = 0; i < s._game_objects.members.length; i++) {
					const m = s._game_objects.members[i];
					if (m && m.alive && m instanceof BaseEnemyGameObject) {
						enemiesAlive++;
					}
				}
			}
			const focus = isGame
				? { x: s._current_focus.x, y: s._current_focus.y }
				: (FlxG.camera ? { x: FlxG.camera._focus.x, y: FlxG.camera._focus.y } : { x: 0, y: 0 });
			const cameraZoom = isGame ? s._current_zoom : (FlxG.camera ? FlxG.camera.zoom : 1);

			return {
				stateName,
				level: GameEngineState._current_level,
				mode: isGame ? s._current_mode : null,
				modeName: isGame ? (MODE_NAMES[s._current_mode] || null) : null,
				activeBalls: isGame ? s._player_balls.countLiving() : 0,
				queuedBalls: isGame ? s._player_balls_in_queue.countLiving() : 0,
				keys: isGame ? s._keys : 0,
				goldUntilNextBall: isGame ? s._gold_until_next_ball : 0,
				maxGoldUntilNextBall: isGame ? s._max_gold_until_next_ball : 0,
				tiltCount: isGame ? s._tilt_count : 0,
				tiltMax: isGame ? s._tilt_count_max : 0,
				enemiesAlive,
				cameraFocus: focus,
				cameraZoom,
				chatText: isGame && s._chatmanager && s._chatmanager._text ? s._chatmanager._text.text : '',
				hudVisible: isGame && s._hud ? !!s._hud._gameui.visible : false,
				castleFinishVisible: isGame && s._hud ? !!s._hud._castle_finish_ui.visible : false,
				gameOverVisible: isGame && s._hud ? !!s._hud._gameover_ui.visible : false,
				airshipMode: isGame && s._transition_airship ? s._transition_airship._mode : null,
				muted: !!FlxG.mute
			};
		},

		skipAirship() {
			const s = game._state;
			if (!(s instanceof GameEngineState)) return false;
			if (s._current_mode !== GameEngineState.MODE_AIRSHIP_TRANSITION_TO_NEXT) return false;
			if (s._transition_airship && s._current_town) {
				const tc = s._current_town.get_center();
				s._transition_airship._hei = 0;
				s._transition_airship._mode = 2;
				s._transition_airship._transition_t = 1;
				s._transition_airship.set_position(tc.x, tc.y);
				s._current_focus.x = tc.x;
				s._current_focus.y = tc.y;
				s._current_zoom = 1;
				FlxG.camera.focusOn(s._current_focus);
				s.set_zoom(1);
			}
			s._complete_airship_landing();
			game.render();
			return true;
		},

		skipCameraCutscene() {
			const s = game._state;
			if (!(s instanceof GameEngineState)) return false;
			s._camera_focus_events.length = 0;
			s._hold_focus = 0;
			s._cutscene_camera_event = false;
			if (s._current_town) {
				const tc = s._current_town.get_center();
				s._current_focus.x = tc.x;
				s._current_focus.y = tc.y;
				s._current_zoom = 1;
				FlxG.camera.focusOn(s._current_focus);
				s.set_zoom(1);
			}
			game.render();
			return true;
		},

		gotoLevel(idx) {
			const clamped = Math.max(0, Math.min(GameEngineState.LEVELS.length - 1, idx | 0));
			GameEngineState._current_level = clamped;
			game._performStateSwitch(new GameEngineState());
			game.render();
			return clamped;
		},

		launchHero(dx, dy, chargeFrames = 60) {
			const s = game._state;
			if (!(s instanceof GameEngineState)) return null;
			if (s._current_mode !== GameEngineState.MODE_GAME) return null;
			if (s._player_balls_in_queue.countLiving() <= 0) return null;

			let hb = 0;
			for (let i = 0; i < s._player_balls_in_queue.length; i++) {
				const m = s._player_balls_in_queue.members[i];
				if (m && m.alive && m.is_nth_is_group(s._player_balls_in_queue) === 0) {
					hb = m._spawn_ct;
					m.kill();
					break;
				}
			}

			const tc = s._current_town.get_center();
			const neu_ball = GameEngineState.cons(PlayerBall, s._player_balls)
				.init(hb)
				.set_centered_position(tc.x, tc.y);
			neu_ball._launched_ct = 0;

			const clampedCharge = Math.max(21, Math.min(s._hold_mouse_ct_max, chargeFrames));
			const scf = clampedCharge / s._hold_mouse_ct_max;
			const dir = Util.normalized(dx, dy);
			dir.scaleBy(2 + 9 * scf);
			s._hold_mouse_ct = 0;
			neu_ball.velocity.x = dir.x;
			neu_ball.velocity.y = dir.y;

			s._chatmanager.push_message(neu_ball.get_name() + ' sets out for adventure!');
			FlxG.play(Resource.SFX_BULLET4);
			game.render();
			return neu_ball;
		},

		triggerCastleFinish() {
			const s = game._state;
			if (!(s instanceof GameEngineState)) return false;

			let castle = null;
			for (let i = 0; i < s._game_objects.members.length; i++) {
				const m = s._game_objects.members[i];
				if (m && m.alive && m instanceof CastleLandmark && m._level === GameEngineState._current_level) {
					castle = m;
					break;
				}
			}
			if (!castle) return false;

			let hero = null;
			for (let i = 0; i < s._player_balls.members.length; i++) {
				const m = s._player_balls.members[i];
				if (m && m.alive) {
					hero = m;
					break;
				}
			}
			if (!hero) {
				hero = this.launchHero(1, 0, 60);
			}
			if (!hero) {
				const cc = castle.get_center();
				hero = GameEngineState.cons(PlayerBall, s._player_balls).init(0).set_centered_position(cc.x, cc.y);
			}
			const cc = castle.get_center();
			hero.set_centered_position(cc.x, cc.y);
			castle.visit_begin(s, hero);
			castle._visiting_duration = 0;
			castle.visit_finished(s);
			game.render();
			return true;
		},

		triggerGameOver() {
			const s = game._state;
			if (!(s instanceof GameEngineState)) return false;
			for (let i = 0; i < s._player_balls.members.length; i++) {
				const m = s._player_balls.members[i];
				if (m && m.alive) {
					if (m._healthbar != null) s._healthbars.remove(m._healthbar);
					m._healthbar = null;
					m._visiting_landmark = null;
					m.kill();
				}
			}
			for (let i = 0; i < s._player_balls_in_queue.members.length; i++) {
				const m = s._player_balls_in_queue.members[i];
				if (m && m.alive) {
					m.kill();
				}
			}
			game.stepOneFrame();
			return true;
		},

		stepFrames(n = 1) {
			const count = Math.max(0, n | 0);
			for (let i = 0; i < count; i++) {
				game.stepOneFrame();
			}
			return this.getState();
		}
	};
}

const SPEAKER_ON_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';
const SPEAKER_MUTE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>';

function setupTouchControls(game) {
	const markTouchDevice = () => {
		if (!document.body.classList.contains('is-touch')) {
			document.body.classList.add('is-touch');
		}
	};
	if ((navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
		(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches)) {
		markTouchDevice();
	}
	window.addEventListener('touchstart', markTouchDevice, { passive: true, once: true });

	const muteBtn = document.getElementById('btn-mute');
	const syncMuteUI = (muted) => {
		if (!muteBtn) return;
		const isMuted = !!muted;
		muteBtn.classList.toggle('is-muted', isMuted);
		muteBtn.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
		muteBtn.innerHTML = (isMuted ? SPEAKER_MUTE_SVG : SPEAKER_ON_SVG) +
			`<span id="btn-mute-label">${isMuted ? 'MUTED' : 'SFX ON'}</span>`;
	};

	if (muteBtn) {
		let handledByPointer = false;
		let resetTimer = 0;

		muteBtn.addEventListener('pointerdown', (e) => {
			e.preventDefault();
			e.stopPropagation();
			FlxG.unlockAudio();
			FlxG.toggleMute();
			handledByPointer = true;
			if (resetTimer) clearTimeout(resetTimer);
			resetTimer = setTimeout(() => { handledByPointer = false; }, 400);
		});

		muteBtn.addEventListener('pointerup', (e) => {
			e.preventDefault();
			e.stopPropagation();
		});

		muteBtn.addEventListener('click', (e) => {
			e.preventDefault();
			e.stopPropagation();
			if (!handledByPointer) {
				FlxG.unlockAudio();
				FlxG.toggleMute();
			}
		});
	}

	FlxG.onMuteChange(syncMuteUI);
	syncMuteUI(FlxG.mute);

	const tiltDock = document.getElementById('mobile-tilt-dock');
	const tiltPad = document.getElementById('mobile-tilt-pad');
	const tiltMeterFill = document.getElementById('tilt-meter-fill');

	if (tiltPad) {
		const buttons = tiltPad.querySelectorAll('button[data-tilt]');
		for (let i = 0; i < buttons.length; i++) {
			const btn = buttons[i];
			btn.addEventListener('pointerdown', (e) => {
				e.preventDefault();
				e.stopPropagation();
				FlxG.unlockAudio();
				const dir = btn.dataset.tilt;
				if (dir) {
					Util.queue_tilt(dir);
				}
				btn.classList.add('is-pressed');
			});
			const releaseVisual = (e) => {
				if (e && typeof e.stopPropagation === 'function') {
					e.stopPropagation();
				}
				btn.classList.remove('is-pressed');
			};
			btn.addEventListener('pointerup', releaseVisual);
			btn.addEventListener('pointercancel', releaseVisual);
			btn.addEventListener('pointerleave', () => btn.classList.remove('is-pressed'));
			btn.addEventListener('click', (e) => {
				e.preventDefault();
				e.stopPropagation();
			});
		}
	}

	let lastPadState = '';
	let lastFillPct = -1;

	const syncTiltUI = () => {
		if (!tiltPad || !tiltDock) return;
		const s = game._state;
		const isPlayable = (s instanceof GameEngineState) && s._current_mode === GameEngineState.MODE_GAME;

		let nextState = 'tilt-hidden';
		let pct = 0;

		if (isPlayable) {
			const activeBalls = s._player_balls ? s._player_balls.countLiving() : 0;
			const tiltCount = s._tilt_count || 0;
			const tiltMax = s._tilt_count_max || 100;
			pct = Math.max(0, Math.min(100, Math.round((tiltCount / tiltMax) * 100)));

			if (activeBalls <= 0) {
				nextState = 'tilt-idle';
			} else if (tiltCount >= tiltMax) {
				nextState = 'tilt-ready';
			} else {
				nextState = 'tilt-charging';
			}
		}

		if (nextState !== lastPadState) {
			lastPadState = nextState;
			const hidden = nextState === 'tilt-hidden';
			tiltDock.classList.toggle('is-hidden', hidden);
			tiltPad.classList.toggle('tilt-hidden', hidden);
			tiltPad.classList.toggle('tilt-ready', nextState === 'tilt-ready');
			tiltPad.classList.toggle('tilt-charging', nextState === 'tilt-charging');
			tiltPad.classList.toggle('tilt-idle', nextState === 'tilt-idle');
		}

		if (tiltMeterFill && pct !== lastFillPct) {
			lastFillPct = pct;
			tiltMeterFill.style.width = pct + '%';
		}
	};

	game.onAfterRender = syncTiltUI;
	syncTiltUI();
}

async function boot() {
	const canvas = document.getElementById('game-canvas');
	if (!canvas) {
		throw new Error('Missing #game-canvas element');
	}
	const ctx = canvas.getContext('2d');
	drawLoadingScreen(ctx, 0, 1);

	try {
		const fontsReady = (typeof document !== 'undefined' && document.fonts && document.fonts.ready)
			? document.fonts.ready.catch(() => {})
			: Promise.resolve();

		await Promise.all([
			fontsReady,
			Resource.loadAll((loaded, total) => {
				drawLoadingScreen(ctx, loaded, total);
			})
		]);
	} catch (err) {
		console.error('Failed to load Pinball Hero assets:', err);
		drawLoadingScreen(ctx, 0, 1, err && err.message ? err.message : 'Asset load error');
		return;
	}

	const save = Util.load_save();
	FlxG.mute = !!save.mute;

	const game = new FlxGame(canvas, MainMenuState, 1000, 500);
	setupTouchControls(game);
	attachDebugAPI(game);
	game.start();
}

boot();
