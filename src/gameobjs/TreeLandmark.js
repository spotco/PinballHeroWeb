import { FlxG } from '../flixel/index.js';
import { Landmark } from './Landmark.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';

export class TreeLandmark extends Landmark {
	constructor() {
		super();
		this.loadGraphic([Resource.TREEBUMPER, Resource.TREEBUMPER2, Resource.TREEBUMPER3][Util.int_random(0, 3)]);
		this._cooldown = {};
	}

	init() {
		this.reset(0, 0);
		this._cooldown = {};
		this.set_scale(1);
		return this;
	}

	game_update(g) {
		this.set_scale(Util.drp(this.scale.x, 1, 10));
		for (const key in this._cooldown) {
			this._cooldown[key] = this._cooldown[key] - 1;
		}
		for (let i = 0; i < g._player_balls.length; i++) {
			const itr_playerball = g._player_balls.members[i];
			if (!itr_playerball || !itr_playerball.alive) continue;
			const k = String(itr_playerball._timestamp);
			if (!this._cooldown[k]) {
				this._cooldown[k] = 0;
			}
			if (
				itr_playerball._invuln_ct <= 0 &&
				itr_playerball._pause_time <= 0 &&
				this.is_hit_game_object(itr_playerball) &&
				this._cooldown[k] <= 0
			) {
				this.hit_player(g, itr_playerball);
				break;
			}
		}
	}

	hit_player(g, itr_playerball) {
		this._cooldown[String(itr_playerball._timestamp)] = 10;
		this.set_scale(1.7);
		if (g._player_balls.countLiving() === 1) FlxG.shake(0.001, 0.1);

		const speed = Util.pt_dist(itr_playerball.velocity.x, itr_playerball.velocity.y, 0, 0);
		const velocityRad = Math.atan2(itr_playerball.velocity.y, itr_playerball.velocity.x);
		const collideRad = Math.atan2(
			itr_playerball.get_center().y - this.get_center().y,
			itr_playerball.get_center().x - this.get_center().x
		) + Math.PI / 2;

		const radians = -velocityRad + 2 * collideRad;
		itr_playerball.velocity.x = speed * Math.cos(radians);
		itr_playerball.velocity.y = speed * Math.sin(radians);
		itr_playerball._hitpoints--;

		FlxG.play(Resource.SFX_JUMP);
	}
}
