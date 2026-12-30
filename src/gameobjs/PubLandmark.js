import { Landmark } from './Landmark.js';
import { PlayerBall } from '../PlayerBall.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GameEngineState } from '../GameEngineState.js';

export class PubLandmark extends Landmark {
	static STAR_COLORS = [0x80D5D5, 0xBFEAEA, 0xFFFFFF, 0x71DD55, 0xA6EA95, 0x9FDFDF, 0xF1F163];

	constructor() {
		super();
		this.loadGraphic(Resource.PUB);
	}

	init() {
		this.landmark_init();
		return this;
	}

	visit_finished(g) {
		g._chatmanager.push_message(this._visiting_player.get_name() + ' recruited a friend at the tavern!');
		for (let j = 0; j < 20; j++) {
			GameEngineState.particle_cons(RotateFadeParticle, g._particles)
				.init(
					this._visiting_player.get_center().x + Util.float_random(-80, 30),
					this._visiting_player.get_center().y + Util.float_random(-50, 30),
					Resource.SPARKLE
				)
				.p_set_scale(Util.float_random(0.5, 0.8))
				.p_set_delay(Util.float_random(0, 10))
				.p_set_alpha(0.8, 0)
				.p_set_vr(Util.float_random(-20, 20))
				.p_set_ctspeed(0.025)
				.p_set_color(PubLandmark.STAR_COLORS[Math.floor(Math.random() * PubLandmark.STAR_COLORS.length)]);
		}

		const speed = Util.pt_dist(this._visiting_player.velocity.x, this._visiting_player.velocity.y, 0, 0);
		const radians = Math.atan2(this._visiting_player.velocity.y, this._visiting_player.velocity.x);

		const rad1 = Math.PI / 4 + radians;
		const rad2 = -Math.PI / 4 + radians;

		this._visiting_player.velocity.y = speed * Math.sin(rad1);
		this._visiting_player.velocity.x = speed * Math.cos(rad1);

		const buddy = GameEngineState.cons(PlayerBall, g._player_balls).init();
		buddy._level = GameEngineState._current_level;
		buddy._launched_ct = this._visiting_player._launched_ct;
		const vc = this._visiting_player.get_center();
		buddy.set_centered_position(vc.x, vc.y);
		buddy.velocity.x = speed * Math.cos(rad2);
		buddy.velocity.y = speed * Math.sin(rad2);

		super.visit_finished(g);
	}

	regen_duration() {
		return 1000;
	}
}
