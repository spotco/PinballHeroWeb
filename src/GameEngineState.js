import { FlxPoint, FlxSprite, FlxGroup, FlxCamera, FlxState, FlxG } from './flixel/index.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { PlayerBall } from './PlayerBall.js';
import { SmallSlimeEnemy } from './enemy/SmallSlimeEnemy.js';
import { LargeSlimeEnemy } from './enemy/LargeSlimeEnemy.js';
import { FoxEnemy } from './enemy/FoxEnemy.js';
import { BearEnemy } from './enemy/BearEnemy.js';
import { DragonEnemy } from './enemy/DragonEnemy.js';
import { Landmark } from './gameobjs/Landmark.js';
import { TownLandmark } from './gameobjs/TownLandmark.js';
import { CastleLandmark } from './gameobjs/CastleLandmark.js';
import { InnLandmark } from './gameobjs/InnLandmark.js';
import { PubLandmark } from './gameobjs/PubLandmark.js';
import { TreeLandmark } from './gameobjs/TreeLandmark.js';
import { GateLandmark } from './gameobjs/GateLandmark.js';
import { KeyGameObject } from './gameobjs/KeyGameObject.js';
import { MountainRange } from './gameobjs/MountainRange.js';
import { NextHeroPopup } from './gameobjs/NextHeroPopup.js';
import { CutSceneObject } from './gameobjs/CutSceneObject.js';
import { TransitionAirship } from './gameobjs/TransitionAirship.js';
import { ThickPath } from './geom/ThickPath.js';
import { CameraFocusEvent } from './CameraFocusEvent.js';
import { ChatManager } from './ChatManager.js';
import { BackgroundManager } from './BackgroundManager.js';
import { GameEngineHUD } from './GameEngineHUD.js';
import { GameEndState } from './GameEndState.js';

export class GameEngineState extends FlxState {
	static MODE_GAME = 0;
	static MODE_CASTLE_FINISH_CUTSCENE = 1;
	static MODE_AIRSHIP_TRANSITION_TO_NEXT = 2;
	static MODE_GAME_OVER = 3;

	static LEVELS = [
		Resource.LEVEL1_DATA,
		Resource.LEVEL2_DATA,
		Resource.LEVEL3_DATA,
		Resource.LEVEL4_DATA
	];

	static ZOOM_CONST = 0.3;
	static _current_level = 0;
	static inst = null;

	static cons(gameClass, g) {
		let rtv = g.getFirstAvailable(gameClass);
		if (rtv == null) {
			rtv = new gameClass();
			g.add(rtv);
		}
		rtv.cameras = g.cameras;
		rtv._level = GameEngineState._current_level;
		return rtv;
	}

	static particle_cons(gameClass, g) {
		let rtv = g.getFirstAvailable(gameClass);
		if (rtv == null) {
			rtv = new gameClass();
			g.add(rtv);
		}
		rtv.cameras = g.cameras;
		return rtv;
	}

	constructor() {
		super();
		this._background_elements = new FlxGroup();
		this._player_balls = new FlxGroup();
		this._player_balls_in_queue = new FlxGroup();
		this._game_objects = new FlxGroup();
		this._healthbars = new FlxGroup();
		this._particles = new FlxGroup();
		this._mountains = new FlxGroup();
		this._current_town = null;
		this._hud = null;
		this._next_hero_popup = null;
		this._chatmanager = null;
		this._bgmgr = null;

		this._aimretic_l = null;
		this._aimretic_r = null;

		this._walls = [];
		this._current_mode = 0;
		this._keys = 0;

		this._fadeout_cover = null;
		this._fadeout_cb = null;
		this._beach = null;
		this._initialcover = null;
		this._hold_focus = 0;
		this._last_keys_any = true;
		this._transition_airship = null;
		this._level_offset = new FlxPoint();

		this._gamecamera = null;
		this._hudcamera = null;

		this._current_zoom = 1;
		this._current_focus = new FlxPoint();
		this._hold_mouse_ct = 0;
		this._hold_mouse_ct_max = 75;
		this._camera_focus_events = [];
		this._cutscene_camera_event = false;

		this._gold_until_next_ball = 5;
		this._max_gold_until_next_ball = 5;

		this._tilt_count = 100;
		this._tilt_count_max = 100;
		this._last_aimretic_visible = true;
		this._current_level_starting_balls = 3;
	}

	create() {
		super.update();
		Util.clear_tilts();
		Util.play_bgm(Resource.BGM_WORLD);
		GameEngineState.inst = this;

		this._aimretic_l = new FlxSprite(0, 0, Resource.AIMRETIC);
		this._aimretic_r = new FlxSprite(0, 0, Resource.AIMRETIC);

		this._bgmgr = new BackgroundManager(this);
		this._background_elements.add(this._bgmgr);
		this.add(this._background_elements);

		this.add(this._mountains);
		this.add(this._game_objects);
		this.add(this._player_balls_in_queue);
		this.add(this._player_balls);
		this.add(this._particles);
		FlxG.visualDebug = false;

		this.set_zoom(1);
		this._player_balls.cameras =
			this._mountains.cameras =
			this._aimretic_l.cameras =
			this._aimretic_r.cameras =
			this._game_objects.cameras =
			this._player_balls_in_queue.cameras =
			this._particles.cameras =
			this._healthbars.cameras = [this._gamecamera];

		this.parseLevel(GameEngineState.LEVELS[GameEngineState._current_level], 0, 0);

		this._hud = new GameEngineHUD(this);
		this.add(this._hud);

		this._hud.add(this._aimretic_l);
		this._hud.add(this._aimretic_r);
		this._hud.add(this._healthbars);

		this._chatmanager = new ChatManager(this);
		this._chatmanager.push_message('And so our story begins...');
		this._hud.add(this._chatmanager);

		this._next_hero_popup = new NextHeroPopup(this);
		this._hud.add(this._next_hero_popup);

		this.set_zoom(1);
		FlxG.camera.focusOn(new FlxPoint(this._current_town.get_center().x, this._current_town.get_center().y));
		this._max_gold_until_next_ball = 5;
		this._gold_until_next_ball = this._max_gold_until_next_ball;

		this._beach = new FlxSprite(
			this._current_town.get_center().x - 1000 - 727,
			this._current_town.get_center().y - 350,
			Resource.BEACH_ENTRY
		);
		this._beach.cameras = [this._gamecamera];
		this._beach.set_scale(2);
		this.add(this._beach);

		this._transition_airship = new TransitionAirship(this);
		this._transition_airship.cameras = [this._gamecamera];
		this.add(this._transition_airship);

		this._transition_airship.set_position(this._current_town.get_center().x - 2000, this._current_town.get_center().y);
		this._transition_airship._transition_initial_pos.x = this._transition_airship._pos.x;
		this._transition_airship._transition_initial_pos.y = this._transition_airship._pos.y;
		this._transition_airship._hei = this._transition_airship._hei_max;
		this._transition_airship._mode = 1;
		this._current_mode = GameEngineState.MODE_AIRSHIP_TRANSITION_TO_NEXT;
		this._hud._gameui.visible = false;

		this._hold_focus = 70;
		this._current_focus.x = this._current_town.get_center().x - 1200;
		this._current_focus.y = this._current_town.get_center().y;
		this._current_zoom = 0.8;

		this._initialcover = new FlxSprite();
		this._initialcover.cameras = [this._hudcamera];
		this._initialcover.makeGraphic(1000, 500, 0xAA000000);
		this.add(this._initialcover);
	}

	make_fadeout_cover(cb) {
		this._fadeout_cover = new FlxSprite();
		this._fadeout_cover.cameras = [this._hudcamera];
		this._fadeout_cover.makeGraphic(1000, 500, 0xFF000000);
		this._fadeout_cover.alpha = 0;
		this._fadeout_cb = cb;
		this.add(this._fadeout_cover);
	}

	set_starting_balls(n) {
		for (let i = 0; i < n; i++) {
			this.add_ball(
				this._current_town.get_center().x + Util.float_random(-40, 40),
				this._current_town.get_center().y + Util.float_random(-40, 40)
			);
		}
	}

	pt_in_gamearea(x, y) {
		let minx = Number.POSITIVE_INFINITY;
		let maxx = Number.NEGATIVE_INFINITY;
		let miny = Number.POSITIVE_INFINITY;
		let maxy = Number.NEGATIVE_INFINITY;
		for (let i_gameobj = this._game_objects.length - 1; i_gameobj >= 0; i_gameobj--) {
			const itr_gameobj = this._game_objects.members[i_gameobj];
			if (!itr_gameobj) continue;
			const c = itr_gameobj.get_center();
			minx = Math.min(c.x, minx);
			maxx = Math.max(c.x, maxx);
			miny = Math.min(c.y, miny);
			maxy = Math.max(c.y, maxy);
		}
		if (minx === Number.POSITIVE_INFINITY) return true;
		minx -= 1000;
		maxx += 1000;
		miny -= 1000;
		maxy += 1000;
		return (x > minx) && (x < maxx) && (y > miny) && (y < maxy);
	}

	update() {
		super.update();

		if (this._initialcover != null) {
			this._initialcover.alpha -= 0.1;
			if (this._initialcover.alpha <= 0) {
				this.remove(this._initialcover);
				this._initialcover = null;
			}
		}
		if (this._fadeout_cover != null) {
			this._fadeout_cover.alpha += 0.025;
			if (this._fadeout_cover.alpha >= 1) {
				const cb = this._fadeout_cb;
				this._fadeout_cb = null;
				if (cb) cb();
				return;
			}
		}

		if (this._current_mode === GameEngineState.MODE_GAME) {
			if (this._beach != null) {
				this.remove(this._beach);
				this._beach = null;
			}
			this._next_hero_popup.game_update(this);
			this.update_heroes_in_queue();
			this.update_camera();
			this.update_aimretic();
			this._chatmanager.game_update(this);
			this._bgmgr.game_update(this);
			this.update_tilt();
			this.update_particles();
			if (!this._cutscene_camera_event) {
				this.update_shoot_ball();
			}
			this.update_bonus_balls();
			this._hud.game_update(this);
			if (this._player_balls.countLiving() <= 0 && this._player_balls_in_queue.countLiving() <= 0) {
				this._current_mode = GameEngineState.MODE_GAME_OVER;
				this._hud.game_over();
			}
			this.update_gameobjs();
		} else if (this._current_mode === GameEngineState.MODE_GAME_OVER) {
			this._hud.game_update(this);
			this.update_gameobjs();
			this.update_particles();
			if ((FlxG.keys.any() && !this._last_keys_any) || FlxG.mouse.justReleased() || FlxG.screenTapped()) {
				FlxG.switchState(new GameEngineState());
				FlxG.play(Resource.SFX_POWERUP);
			}
			this._last_keys_any = FlxG.keys.any();
		} else if (this._current_mode === GameEngineState.MODE_CASTLE_FINISH_CUTSCENE) {
			this._hud.game_update(this);
			this.update_camera();
			this.update_gameobjs();
			this.update_particles();
		} else if (this._current_mode === GameEngineState.MODE_AIRSHIP_TRANSITION_TO_NEXT) {
			this._hud.game_update(this);
			this.update_camera();
			this._bgmgr.game_update(this);
			this.update_particles();

			if (this._transition_airship._mode === 0) {
				this._transition_airship._hei += 3;
				this._transition_airship.set_position(this._transition_airship._pos.x, this._transition_airship._pos.y);
				if (this._transition_airship._hei > this._transition_airship._hei_max) {
					this._transition_airship._mode = 1;
					this._transition_airship._transition_t = 0;
					this._transition_airship._transition_initial_pos.x = this._transition_airship._pos.x;
					this._transition_airship._transition_initial_pos.y = this._transition_airship._pos.y;
				}
			} else if (this._transition_airship._mode === 1) {
				this._transition_airship._transition_t += 0.005;
				const neu_pos = Util.lerp_pos(
					this._transition_airship._transition_initial_pos,
					this._current_town.get_center(),
					this._transition_airship._transition_t
				);
				this._transition_airship.set_position(neu_pos.x, neu_pos.y);
				if (this._transition_airship._transition_t >= 1) {
					this._transition_airship._mode = 2;
				}
			} else if (this._transition_airship._mode === 2) {
				this._transition_airship._hei -= 3;
				this._transition_airship.set_position(this._transition_airship._pos.x, this._transition_airship._pos.y);
				if (this._transition_airship._hei <= 0) {
					this._complete_airship_landing();
				}
			}
		}
	}

	_complete_airship_landing() {
		this._current_mode = GameEngineState.MODE_GAME;
		Util.clear_tilts();
		if (this._transition_airship != null) {
			this.remove(this._transition_airship);
		}
		if (this._initialcover != null) {
			this.remove(this._initialcover);
			this._initialcover = null;
		}
		this._hold_focus = 0;

		for (let i_gameobj = this._game_objects.length - 1; i_gameobj >= 0; i_gameobj--) {
			const itr_gameobj = this._game_objects.members[i_gameobj];
			if (!itr_gameobj) continue;
			if (itr_gameobj._level === GameEngineState._current_level) continue;
			if (itr_gameobj.alive) itr_gameobj.kill();
		}
		for (let i_mtn = this._mountains.length - 1; i_mtn >= 0; i_mtn--) {
			if (this._mountains.members[i_mtn] == null) continue;
			if (this._mountains.members[i_mtn]._level === GameEngineState._current_level) continue;
			this._mountains.remove(this._mountains.members[i_mtn]);
		}
		if (this._chatmanager._messages.length === 0) {
			this._chatmanager.push_message('And so the heroes arrived in a new region.');
		}
		this.set_starting_balls(this._current_level_starting_balls);
		this._hud._gameui.visible = true;
		FlxG.play(Resource.SFX_POWERUP);
	}

	transition_next_level() {
		GameEngineState._current_level = (GameEngineState._current_level + 1) % GameEngineState.LEVELS.length;
		const save = Util.load_save();
		if (GameEngineState._current_level === 0) {
			Util.save_progress({
				highestLevel: Math.max(save.highestLevel || 0, GameEngineState.LEVELS.length),
				gamesWon: (save.gamesWon || 0) + 1
			});
			this.make_fadeout_cover(() => {
				FlxG.switchState(new GameEndState());
			});
			return;
		}
		Util.save_progress({
			highestLevel: Math.max(save.highestLevel || 0, GameEngineState._current_level)
		});
		FlxG.play(Resource.SFX_POWERUP);
		this._level_offset.x += 1500;
		this._level_offset.y += 1000 * (GameEngineState._current_level % 2 === 0 ? -1 : 1);
		this._chatmanager.clear_messages();

		for (let i_playerball = this._player_balls.length - 1; i_playerball >= 0; i_playerball--) {
			const itr_playerball = this._player_balls.members[i_playerball];
			if (!itr_playerball) continue;
			if (itr_playerball._level === GameEngineState._current_level) continue;
			if (itr_playerball.alive) itr_playerball.kill();
		}
		for (let i = 0; i < this._player_balls_in_queue.members.length; i++) {
			const itr = this._player_balls_in_queue.members[i];
			if (itr) itr.kill();
		}
		for (let i_hp = this._healthbars.length - 1; i_hp >= 0; i_hp--) {
			this._healthbars.remove(this._healthbars.members[i_hp]);
		}
		for (let i_particle = this._particles.length - 1; i_particle >= 0; i_particle--) {
			const itr_particle = this._particles.members[i_particle];
			if (itr_particle && itr_particle.alive) itr_particle.kill();
		}
		for (let i_wall = this._walls.length - 1; i_wall >= 0; i_wall--) {
			if (this._walls[i_wall]._level === GameEngineState._current_level) continue;
			this._walls.splice(i_wall, 1);
		}
		for (let i_gameobj = this._game_objects.length - 1; i_gameobj >= 0; i_gameobj--) {
			const itr_gameobj = this._game_objects.members[i_gameobj];
			if (!itr_gameobj) continue;
			if (itr_gameobj._level === GameEngineState._current_level || itr_gameobj instanceof Landmark) continue;
			if (itr_gameobj.alive) itr_gameobj.kill();
		}

		this._hold_mouse_ct = 0;
		this._camera_focus_events.length = 0;

		if (this._transition_airship != null) this.remove(this._transition_airship);
		this._transition_airship = new TransitionAirship(this);
		this._transition_airship.cameras = [this._gamecamera];
		this.add(this._transition_airship);

		this._transition_airship.set_position(this._hud._castle_transition_start.x, this._hud._castle_transition_start.y + 30);
		this.parseLevel(GameEngineState.LEVELS[GameEngineState._current_level], this._level_offset.x, this._level_offset.y);
		this._current_mode = GameEngineState.MODE_AIRSHIP_TRANSITION_TO_NEXT;
	}

	set_zoom(zoom_scale) {
		let neu_camera;
		if (this._gamecamera == null) {
			neu_camera = new FlxCamera(0, 0, 1000 / GameEngineState.ZOOM_CONST, 500 / GameEngineState.ZOOM_CONST);
			neu_camera.antialiasing = true;
			neu_camera.bgColor = 0xFF79BA66;
		} else {
			neu_camera = FlxG.camera;
		}

		neu_camera.zoom = zoom_scale;

		neu_camera.x = ((1000 * GameEngineState.ZOOM_CONST) - 1000) / 2 / GameEngineState.ZOOM_CONST;
		neu_camera.y = ((500 * GameEngineState.ZOOM_CONST) - 500) / 2 / GameEngineState.ZOOM_CONST;
		if (this._gamecamera == null) {
			FlxG.resetCameras(neu_camera);
			this._gamecamera = neu_camera;

			this._hudcamera = new FlxCamera(0, 0, 1000, 500);
			this._hudcamera.bgColor = 0x00000000;
			FlxG.addCamera(this._hudcamera);
		}
	}

	update_camera() {
		const tar_focus = new FlxPoint(this._current_focus.x, this._current_focus.y);
		let tar_zoom = this._current_zoom;
		let drpf = 10;
		let magn = Util.point_dist(Util.smouse_x(), Util.smouse_y(), 1000 / 2, 500 / 2);
		const dir = Util.normalized(Util.smouse_x() - 1000 / 2, Util.smouse_y() - 500 / 2);

		const camera_focus_events_cutscene = [];
		const camera_focus_events_regular = [];
		for (let ci = this._camera_focus_events.length - 1; ci >= 0; ci--) {
			const c = this._camera_focus_events[ci];
			c._ct--;
			if (c._ct <= 0) {
				this._camera_focus_events.splice(ci, 1);
			} else if (c._priority === CameraFocusEvent.PRIORITY_GAMECUTSCENE) {
				camera_focus_events_cutscene.push(c);
			} else if (c._priority === CameraFocusEvent.PRIORITY_REGULAR) {
				camera_focus_events_regular.push(c);
			}
		}

		this._cutscene_camera_event = false;
		if (this._hold_focus > 0) {
			this._hold_focus--;
			tar_zoom = this._current_zoom;
		} else if (this._current_mode === GameEngineState.MODE_AIRSHIP_TRANSITION_TO_NEXT) {
			tar_zoom = 1 - 0.3 * (this._transition_airship._hei / this._transition_airship._hei_max);
			tar_focus.x = this._transition_airship._pos.x - 118 / 2;
			tar_focus.y = this._transition_airship._pos.y - this._transition_airship._hei - 92 / 2;
		} else if (camera_focus_events_cutscene.length > 0) {
			const c = camera_focus_events_cutscene.shift();
			tar_focus.x = c._position.x;
			tar_focus.y = c._position.y;
			tar_zoom = c._zoom_tar;
			drpf = 30;
			this._cutscene_camera_event = true;
		} else if (FlxG.mouse.pressed() && this._player_balls_in_queue.countLiving() > 0) {
			this._hold_mouse_ct = Math.min(this._hold_mouse_ct + 1, this._hold_mouse_ct_max);
			const scf = this._hold_mouse_ct / this._hold_mouse_ct_max;
			magn = (magn / 600) * (300 + scf * 500);
			dir.scaleBy(magn);
			tar_focus.x = this._current_town.get_center().x + dir.x;
			tar_focus.y = this._current_town.get_center().y + dir.y;
			tar_zoom = 1;
		} else if (camera_focus_events_regular.length > 0) {
			const c = camera_focus_events_regular.shift();
			tar_focus.x = c._position.x;
			tar_focus.y = c._position.y;
			tar_zoom = c._zoom_tar;
			drpf = 30;
		} else if (this._player_balls.countLiving() === 1) {
			for (let i = 0; i < this._player_balls.length; i++) {
				const itr = this._player_balls.members[i];
				if (itr && itr.alive) {
					tar_focus.x = itr.get_center().x;
					tar_focus.y = itr.get_center().y;
				}
			}
			tar_zoom = 1;
		} else if (this._player_balls.countLiving() > 0) {
			let cx = 0;
			let cy = 0;
			let ct = 0;
			let minx = Number.POSITIVE_INFINITY;
			let miny = Number.POSITIVE_INFINITY;
			let maxx = Number.NEGATIVE_INFINITY;
			let maxy = Number.NEGATIVE_INFINITY;

			for (let i = 0; i < this._player_balls.length; i++) {
				const itr = this._player_balls.members[i];
				if (itr && itr.alive) {
					const c = itr.get_center();
					cx += c.x;
					cy += c.y;
					minx = Math.min(minx, c.x);
					miny = Math.min(miny, c.y);
					maxx = Math.max(maxx, c.x);
					maxy = Math.max(maxy, c.y);
					ct++;
				}
			}
			cx /= ct;
			cy /= ct;
			tar_focus.x = cx;
			tar_focus.y = cy;
			let max_dist = Math.max(maxx - minx, (maxy - miny) * 2);
			max_dist = Math.max(max_dist - 200, 0);
			max_dist = Math.min(max_dist, 1500);
			tar_zoom = 1 - max_dist / 1500 * 0.6;
		} else {
			magn = (magn / 600) * 300;
			dir.scaleBy(magn);
			tar_focus.x = this._current_town.get_center().x + dir.x;
			tar_focus.y = this._current_town.get_center().y + dir.y;
			tar_zoom = 1;
		}

		this._current_focus = Util.drp_pos(this._current_focus, tar_focus, drpf);
		this._current_zoom = Util.drp(this._current_zoom, tar_zoom, 30);

		FlxG.camera.focusOn(this._current_focus);
		this.set_zoom(this._current_zoom);
	}

	add_ball(x, y, spawn_ct = -1) {
		const pb = GameEngineState.cons(PlayerBall, this._player_balls_in_queue).init(spawn_ct).set_centered_position(x, y);
		pb._level = GameEngineState._current_level;
		return pb.get_name();
	}

	update_bonus_balls() {
		if (this._gold_until_next_ball <= 0) {
			const nbname = this.add_ball(
				this._current_town.get_center().x + Util.float_random(-100, 100),
				this._current_town.get_center().y + Util.float_random(-100, 100)
			);
			this._max_gold_until_next_ball += 5;
			this._gold_until_next_ball = this._max_gold_until_next_ball;
			this._chatmanager.push_message('A ' + nbname + ' has joined your party!');
			FlxG.play(Resource.SFX_POWERUP);
		}
	}

	update_shoot_ball() {
		if (FlxG.mouse.justReleased()) {
			if (this._player_balls_in_queue.countLiving() > 0 && this._hold_mouse_ct > 20) {
				let hb = 0;
				for (let i = 0; i < this._player_balls_in_queue.length; i++) {
					const m = this._player_balls_in_queue.members[i];
					if (m && m.alive && m.is_nth_is_group(this._player_balls_in_queue) === 0) {
						hb = m._spawn_ct;
						m.kill();
						break;
					}
				}

				const neu_ball = GameEngineState.cons(PlayerBall, this._player_balls)
					.init(hb)
					.set_centered_position(this._current_town.get_center().x, this._current_town.get_center().y);
				neu_ball._launched_ct = 0;
				const dir = Util.normalized(
					Util.wmouse_x() - this._current_town.get_center().x,
					Util.wmouse_y() - this._current_town.get_center().y
				);
				const scf = this._hold_mouse_ct / this._hold_mouse_ct_max;
				dir.scaleBy(2 + 9 * scf);
				neu_ball.velocity.x = dir.x;
				neu_ball.velocity.y = dir.y;

				this._chatmanager.push_message(neu_ball.get_name() + ' sets out for adventure!');
				FlxG.play(Resource.SFX_BULLET4);
			}
			this._hold_mouse_ct = 0;
		} else if (!FlxG.mouse.pressed()) {
			this._hold_mouse_ct = 0;
		}
	}

	update_particles() {
		for (let i_particle = this._particles.length - 1; i_particle >= 0; i_particle--) {
			const itr_particle = this._particles.members[i_particle];
			if (itr_particle && itr_particle.alive) {
				itr_particle.game_update(this);
				if (itr_particle.should_remove(this)) itr_particle.do_remove(this);
			}
		}
	}

	update_gameobjs() {
		for (let i_gameobj = this._game_objects.length - 1; i_gameobj >= 0; i_gameobj--) {
			const itr_gameobj = this._game_objects.members[i_gameobj];
			if (itr_gameobj && itr_gameobj.alive) {
				itr_gameobj.game_update(this);
				if (itr_gameobj.should_remove(this)) itr_gameobj.do_remove(this);
			}
		}
		for (let i_playerball = this._player_balls.length - 1; i_playerball >= 0; i_playerball--) {
			const itr_playerball = this._player_balls.members[i_playerball];
			if (itr_playerball && itr_playerball.alive) {
				if (itr_playerball._battling_enemies.length === 0 && itr_playerball._pause_time <= 0) {
					let bounce = false;
					for (let w = 0; w < this._walls.length; w++) {
						bounce = bounce || this._walls[w].bounceCollision(itr_playerball, this);
					}
					if (bounce) {
						bounce = false;
						for (let w = 0; w < this._walls.length; w++) {
							bounce = bounce || this._walls[w].bounceCollision(itr_playerball, this);
						}
						if (bounce) {
							itr_playerball.velocity.x = 0;
							itr_playerball.velocity.y = 0;
						}
					}
				}
				itr_playerball.game_update(this);
				if (itr_playerball.should_remove(this)) itr_playerball.do_remove(this);
			}
		}
	}

	update_tilt() {
		const vt_up = Util.consume_tilt('up');
		const vt_down = Util.consume_tilt('down');
		const vt_left = Util.consume_tilt('left');
		const vt_right = Util.consume_tilt('right');
		const tilt_up = Util.is_key(Util.MOVE_UP, true) || vt_up;
		const tilt_down = Util.is_key(Util.MOVE_DOWN, true) || vt_down;
		const tilt_left = Util.is_key(Util.MOVE_LEFT, true) || vt_left;
		const tilt_right = Util.is_key(Util.MOVE_RIGHT, true) || vt_right;
		if ((tilt_down || tilt_left || tilt_right || tilt_up) && this._tilt_count >= this._tilt_count_max) {
			FlxG.play(Resource.SFX_ROCKBREAK);

			for (let i_playerball = this._player_balls.length - 1; i_playerball >= 0; i_playerball--) {
				const itr_playerball = this._player_balls.members[i_playerball];
				if (!itr_playerball || !itr_playerball.alive) continue;
				itr_playerball._pause_time = 0;
				if (itr_playerball._battling_enemies.length === 0 && itr_playerball._visiting_landmark == null) {
					if (tilt_left) {
						itr_playerball.velocity.x = Math.min(itr_playerball.velocity.x, -7);
						itr_playerball.velocity.y *= 0.3;
					} else if (tilt_right) {
						itr_playerball.velocity.x = Math.max(itr_playerball.velocity.x, 7);
						itr_playerball.velocity.y *= 0.3;
					} else if (tilt_up) {
						itr_playerball.velocity.y = Math.min(itr_playerball.velocity.y, -10);
						itr_playerball.velocity.x *= 0.3;
					} else if (tilt_down) {
						itr_playerball.velocity.y = Math.max(itr_playerball.velocity.y, 7);
						itr_playerball.velocity.x *= 0.3;
					}
				}
			}
			if (tilt_left) {
				FlxG.shake(0.01, 0.2, null, true, FlxCamera.SHAKE_HORIZONTAL_ONLY);
			} else if (tilt_right) {
				FlxG.shake(0.01, 0.2, null, true, FlxCamera.SHAKE_HORIZONTAL_ONLY);
			} else if (tilt_up) {
				FlxG.shake(0.01, 0.2, null, true, FlxCamera.SHAKE_VERTICAL_ONLY);
			} else if (tilt_down) {
				FlxG.shake(0.01, 0.2, null, true, FlxCamera.SHAKE_VERTICAL_ONLY);
			}
			this._tilt_count = 0;
		} else if (this._tilt_count < this._tilt_count_max) {
			this._tilt_count++;
		}
	}

	update_heroes_in_queue() {
		for (let i = 0; i < this._player_balls_in_queue.members.length; i++) {
			const itr = this._player_balls_in_queue.members[i];
			if (!itr || !itr.alive) continue;
			const ct = itr.is_nth_is_group(this._player_balls_in_queue);
			if (ct < 0) continue;
			const theta = Math.PI * 0.2 * ct;
			const dist = Math.sqrt(ct) * 15 + 12;
			if (
				Util.point_dist(
					itr.get_center().x,
					itr.get_center().y,
					this._current_town.get_center().x + Math.sin(theta) * dist,
					this._current_town.get_center().y + Math.cos(theta) * dist
				) > 20
			) {
				itr.set_scale(1);
			} else {
				const tar_scale = 0.2 + 0.8 * (1 / (ct + 1));
				itr.set_scale(Util.drp(itr.scale.x, tar_scale, 10));
			}

			if (ct === 0) {
				itr.set_centered_position(
					Util.drp(itr.get_center().x, this._current_town.get_center().x, 15),
					Util.drp(itr.get_center().y, this._current_town.get_center().y, 15)
				);
			} else {
				itr.set_centered_position(
					Util.drp(itr.get_center().x, this._current_town.get_center().x + Math.sin(theta) * dist, 15),
					Util.drp(itr.get_center().y, this._current_town.get_center().y + Math.cos(theta) * dist, 15)
				);
			}
		}
	}

	update_aimretic() {
		this._aimretic_l.set_position(this._current_town.get_center().x, this._current_town.get_center().y - 150);
		this._aimretic_r.set_position(this._current_town.get_center().x, this._current_town.get_center().y - 150);

		let next_hero_popup_tar_alpha = 1;
		if (!this._cutscene_camera_event && FlxG.mouse.pressed() && this._player_balls_in_queue.countLiving() > 0) {
			const pct = this._hold_mouse_ct / this._hold_mouse_ct_max;

			this._aimretic_l.angle =
				Util.RAD_TO_DEG * Math.atan2(Util.wmouse_y() - this._current_town.get_center().y, Util.wmouse_x() - this._current_town.get_center().x) +
				90 + 45 * (1 - pct);
			this._aimretic_r.angle =
				Util.RAD_TO_DEG * Math.atan2(Util.wmouse_y() - this._current_town.get_center().y, Util.wmouse_x() - this._current_town.get_center().x) +
				90 - 45 * (1 - pct);

			this._aimretic_l.alpha = pct * pct;
			this._aimretic_l.visible = true;
			this._aimretic_r.alpha = pct * pct;
			this._aimretic_r.visible = true;
			this._aimretic_l.set_scale(1 + 0.75 * (1 - pct));
			this._aimretic_r.set_scale(1 + 0.75 * (1 - pct));
			next_hero_popup_tar_alpha = 0;
		} else {
			this._aimretic_l.visible = false;
			this._aimretic_r.visible = false;
			next_hero_popup_tar_alpha = Util.pt_dist(Util.smouse_x(), Util.smouse_y(), 500, 250) / 300;
		}
		this._next_hero_popup.set_alpha(Util.drp(this._next_hero_popup.get_alpha(), next_hero_popup_tar_alpha, 10));
		if (this._aimretic_l.visible && !this._last_aimretic_visible) FlxG.play(Resource.SFX_SPIN);
		this._last_aimretic_visible = this._aimretic_l.visible;
	}

	pickup_gold() {
		this._gold_until_next_ball--;
	}

	parseLevel(levelKey, offsetx, offsety) {
		const level = Resource.getLevel(levelKey);
		this._max_gold_until_next_ball = level.start_x;
		this._gold_until_next_ball = this._max_gold_until_next_ball;
		this._current_level_starting_balls = level.start_y;

		for (let i = 0; i < level.islands.length; i++) {
			const p = level.islands[i];
			const tp = new ThickPath([
				new FlxPoint(p.x1 + offsetx, -p.y1 + offsety),
				new FlxPoint(p.x2 + offsetx, -p.y2 + offsety)
			], 30);
			tp._level = GameEngineState._current_level;
			this._walls.push(tp);

			const tmp = new MountainRange();
			tmp.cameras = this._mountains.cameras;
			tmp.init(tp);
			tmp._level = GameEngineState._current_level;
			this._mountains.add(tmp);
		}

		for (let i = 0; i < level.objects.length; i++) {
			const obj = level.objects[i];
			const objx = obj.x + offsetx;
			const objy = -obj.y + offsety;
			let mark = null;

			switch (obj.type) {
				case 'townstart':
					mark = this._current_town = GameEngineState.cons(TownLandmark, this._game_objects)
						.init()
						.set_centered_position(objx, objy);
					break;
				case 'castle':
					mark = GameEngineState.cons(CastleLandmark, this._game_objects)
						.init(this)
						.set_centered_position(objx, objy);
					break;
				case 'inn':
					mark = GameEngineState.cons(InnLandmark, this._game_objects)
						.init()
						.set_centered_position(objx, objy);
					break;
				case 'pub':
					mark = GameEngineState.cons(PubLandmark, this._game_objects)
						.init()
						.set_centered_position(objx, objy);
					break;
				case 'tree':
					mark = GameEngineState.cons(TreeLandmark, this._game_objects)
						.init()
						.set_centered_position(objx, objy);
					break;
				case 'gate': {
					const dirby = new FlxPoint(obj.dir.x, -obj.dir.y);
					dirby.x *= 120;
					dirby.y *= 120;

					const pt1 = new FlxPoint(objx + dirby.x, objy + dirby.y);
					const pt2 = new FlxPoint(objx - dirby.x, objy - dirby.y);

					const tp = new ThickPath([pt1, pt2], 30);
					tp._level = GameEngineState._current_level;
					this._walls.push(tp);

					mark = GameEngineState.cons(GateLandmark, this._game_objects)
						.init(tp)
						.set_centered_position(objx, objy);
					mark.angle = Util.RAD_TO_DEG * Math.atan2(-obj.dir.y, obj.dir.x);
					break;
				}
				case 'key':
					mark = GameEngineState.cons(KeyGameObject, this._game_objects)
						.init()
						.set_centered_position(objx, objy);
					break;
				case 'tutorial_launch': {
					const cso = GameEngineState.cons(CutSceneObject, this._game_objects).init();
					cso.loadGraphic(Resource.TUTORIAL_LAUNCH);
					cso.set_centered_position(objx, objy);
					mark = cso;
					break;
				}
				case 'tutorial_tilt': {
					const cso = GameEngineState.cons(CutSceneObject, this._game_objects).init();
					cso.loadGraphic(Resource.TUTORIAL_TILT);
					cso.set_centered_position(objx, objy);
					mark = cso;
					break;
				}
				case 'town':
					mark = GameEngineState.cons(TownLandmark, this._game_objects)
						.init()
						.set_centered_position(objx, objy);
					break;
				case 'smallslime':
					mark = GameEngineState.cons(SmallSlimeEnemy, this._game_objects)
						.init()
						.set_centered_position(objx, objy);
					break;
				case 'largeslime':
					mark = GameEngineState.cons(LargeSlimeEnemy, this._game_objects)
						.init()
						.set_centered_position(objx, objy);
					break;
				case 'fox':
					mark = GameEngineState.cons(FoxEnemy, this._game_objects)
						.init()
						.set_centered_position(objx, objy);
					break;
				case 'bear':
					mark = GameEngineState.cons(BearEnemy, this._game_objects)
						.init()
						.set_centered_position(objx, objy);
					break;
				case 'dragon':
					mark = GameEngineState.cons(DragonEnemy, this._game_objects)
						.init()
						.set_centered_position(objx, objy);
					break;
			}
			if (mark != null) mark._level = GameEngineState._current_level;
		}
	}
}
