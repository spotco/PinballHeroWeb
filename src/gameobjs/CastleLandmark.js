import { FlxGroup, FlxG } from '../flixel/index.js';
import { Landmark } from './Landmark.js';
import { PrincessHelpPopup } from './PrincessHelpPopup.js';
import { CutSceneObject } from './CutSceneObject.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';
import { CameraFocusEvent } from '../CameraFocusEvent.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GameEngineState } from '../GameEngineState.js';

export class CastleLandmark extends Landmark {
	constructor() {
		super();
		this.loadGraphic(Resource.CASTLE, true, false, 198, 192);
		this.addAnimation('alive', [0]);
		this.addAnimation('dead', [1]);
		this._castle_finished = false;
		this._princess_help = null;
		this._has_loaded_camera_evt = false;
	}

	init(g) {
		this.reset(0, 0);
		this.landmark_init();
		this._princess_help = GameEngineState.cons(PrincessHelpPopup, g._game_objects).init();

		this._castle_finished = false;
		this.play('alive');
		this._has_loaded_camera_evt = false;
		return this;
	}

	game_update(g) {
		if (!this._has_loaded_camera_evt && g._current_mode === GameEngineState.MODE_GAME) {
			g._camera_focus_events.push(
				new CameraFocusEvent(this.get_center().x, this.get_center().y - 80, 180, 0.9, CameraFocusEvent.PRIORITY_GAMECUTSCENE)
			);
			this._has_loaded_camera_evt = true;
		}
		if (this._princess_help) {
			this._princess_help.set_castle_pos(this.get_center().x, this.get_center().y);
			if (this._respawn_duration > 0 || this._visiting_player != null || this._castle_finished) {
				this._princess_help._tar_alpha = 0;
			} else {
				this._princess_help._tar_alpha = 1;
			}
		}
		if (this._castle_finished) {
			this.set_scale(1);
			this.alpha = 1;
		} else {
			super.game_update(g);
		}
	}

	visit_begin(g, itr_playerball) {
		g._camera_focus_events.push(
			new CameraFocusEvent(this.get_center().x, this.get_center().y + 40, Number.POSITIVE_INFINITY, 1, CameraFocusEvent.PRIORITY_GAMECUTSCENE)
		);
		super.visit_begin(g, itr_playerball);
	}

	visit_finished(g) {
		FlxG.play(Resource.SFX_EXPLOSION);
		for (let i = 0; i < 30; i++) {
			GameEngineState.particle_cons(RotateFadeParticle, g._particles)
				.init(this.get_center().x + Util.float_random(-60, 60), this.get_center().y + Util.float_random(-60, 60))
				.p_set_scale(Util.float_random(1.2, 1.8))
				.p_set_delay(Util.float_random(0, 20));
		}
		this.play('dead');
		this._castle_finished = true;
		g._camera_focus_events.push(
			new CameraFocusEvent(this.get_center().x, this.get_center().y + 40, Number.POSITIVE_INFINITY, 2, CameraFocusEvent.PRIORITY_GAMECUTSCENE)
		);

		const spawnCt = this._visiting_player ? this._visiting_player._spawn_ct : 0;
		const off = spawnCt === 1 ? -10 : (spawnCt === 3 ? -4 : 0);
		const hero = GameEngineState.cons(CutSceneObject, g._game_objects)
			.init()
			.load_hero_anim(spawnCt)
			.set_centered_position(this.get_center().x - 27, this.get_center().y + 15 + off);

		let princess;
		const current_level = GameEngineState._current_level;
		if (current_level === 0) {
			princess = GameEngineState.cons(CutSceneObject, g._game_objects)
				.init()
				.load_dog_anim()
				.set_centered_position(this.get_center().x + 27, this.get_center().y + 10);
			g._hud.show_castle_finish_message(g, ['Woof Woof!', '(Wow such brave, but the princess is in another castle!)']);
			princess.set_talk();
		} else if (current_level === 1) {
			princess = GameEngineState.cons(CutSceneObject, g._game_objects)
				.init()
				.load_old_man_anim()
				.set_centered_position(this.get_center().x + 27, this.get_center().y + 10);
			g._hud.show_castle_finish_message(g, ["It's dangerous to go alone, take this!", '(No princesses to see here!)']);
			princess.set_talk();
		} else if (current_level === 2) {
			princess = GameEngineState.cons(CutSceneObject, g._game_objects)
				.init()
				.load_bones_anim()
				.set_centered_position(this.get_center().x + 27, this.get_center().y + 10);
			g._hud.show_castle_finish_message(g, ['.....', "(I sure hope that wasn't a princess!)"]);
		} else {
			princess = GameEngineState.cons(CutSceneObject, g._game_objects)
				.init()
				.load_princess_anim()
				.set_centered_position(this.get_center().x, this.get_center().y + 10);
			g._hud.show_castle_finish_message(g, ["Wow, you're cute!", 'Thanks for saving us! The world is now at peace.']);
			princess.set_talk();
			hero.set_centered_position(this.get_center().x - 3, this.get_center().y + 70);
		}

		g._game_objects.sort('y', FlxGroup.ASCENDING);
		g._current_mode = GameEngineState.MODE_CASTLE_FINISH_CUTSCENE;
		g._hud._castle_transition_start = this.get_center();
	}
}
