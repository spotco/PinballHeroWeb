import { FlxG } from '../flixel/index.js';
import { GameObject } from '../GameObject.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';

export class Landmark extends GameObject {
	constructor() {
		super();
		this._visiting_player = null;
		this._visiting_duration = 0;
		this._respawn_duration = 0;
		this._toggle = 0;
	}

	landmark_init() {
		this.reset(0, 0);
		this._visiting_player = null;
		this._visiting_duration = 0;
		this._respawn_duration = 0;
		this._toggle = 0;
		this.alpha = 1;
		this.set_scale(1);
		return this;
	}

	game_update(g) {
		this.scale.x = Util.drp(this.scale.x, 1, 6);
		this.scale.y = Util.drp(this.scale.y, 1, 6);

		if (this._respawn_duration > 0) {
			this.alpha = 0.3;
			this.set_scale(1 - this._respawn_duration / this.regen_duration());
			this._respawn_duration--;
			return;
		} else if (this._visiting_player == null) {
			for (let i = 0; i < g._player_balls.length; i++) {
				const itr_playerball = g._player_balls.members[i];
				if (!itr_playerball || !itr_playerball.alive || itr_playerball._battling_enemies.length > 0 || itr_playerball._visiting_landmark != null) {
					continue;
				}

				if (this.is_hit_game_object(itr_playerball)) {
					this.visit_begin(g, itr_playerball);
					break;
				}
			}
		}
		this.alpha = 1;

		if (this._visiting_player != null) {
			if (!this._visiting_player.alive) {
				this._visiting_player = null;
				return;
			}
			this._visiting_player.set_centered_position(
				Util.drp(this._visiting_player.get_center().x, this.get_center().x, 5),
				Util.drp(this._visiting_player.get_center().y, this.get_center().y, 5)
			);
			this._visiting_duration--;
			if (this._visiting_duration % 15 === 0) {
				if (this._toggle % 2 === 0) {
					this.scale.y = 1.75;
					FlxG.play(Resource.SFX_HIT);
				} else {
					this.scale.x = 1.75;
					FlxG.play(Resource.SFX_HIT);
				}
				this._toggle++;
			}
			if (this._visiting_duration < 0) {
				this.visit_finished(g);
			}
		}
	}

	visit_begin(g, itr_playerball) {
		FlxG.play(Resource.SFX_SPIN);
		this._visiting_player = itr_playerball;
		itr_playerball._visiting_landmark = this;
		if (g._player_balls.countLiving() === 1) FlxG.shake(0.001, 0.1);
		this.scale.x = 1.75;
		this._visiting_duration = this.visit_duration();
	}

	visit_finished(g) {
		FlxG.play(Resource.SFX_POWERUP);
		this._visiting_player._visiting_landmark = null;
		this._visiting_player = null;
		this._respawn_duration = this.regen_duration();
		if (g._player_balls.countLiving() === 1) FlxG.shake(0.001, 0.1);
	}

	visit_duration() {
		return 80;
	}

	regen_duration() {
		return 150;
	}
}
