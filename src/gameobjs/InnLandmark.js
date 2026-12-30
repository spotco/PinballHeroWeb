import { Landmark } from './Landmark.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GameEngineState } from '../GameEngineState.js';

export class InnLandmark extends Landmark {
	constructor() {
		super();
		this.loadGraphic(Resource.INN);
	}

	init() {
		this.landmark_init();
		return this;
	}

	visit_finished(g) {
		g._chatmanager.push_message(this._visiting_player.get_name() + ' rested up at an inn!');
		for (let j = 0; j < 10; j++) {
			GameEngineState.particle_cons(RotateFadeParticle, g._particles)
				.init(
					this._visiting_player.get_center().x + Util.float_random(-50, 10),
					this._visiting_player.get_center().y + Util.float_random(-10, 10),
					Resource.HP_SPARK
				)
				.p_set_scale(Util.float_random(0.9, 1.2))
				.p_set_delay(Util.float_random(0, 10))
				.p_set_alpha(0.8, 0)
				.p_set_velocity(0, Util.float_random(-3, -1))
				.p_set_ctspeed(0.025);
		}
		this._visiting_player._hitpoints = this._visiting_player._max_hitpoints;
		super.visit_finished(g);
	}

	regen_duration() {
		return 200;
	}
}
