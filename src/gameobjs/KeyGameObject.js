import { FlxG } from '../flixel/index.js';
import { GameObject } from '../GameObject.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GameEngineState } from '../GameEngineState.js';

export class KeyGameObject extends GameObject {
	constructor() {
		super();
		this.loadGraphic(Resource.KEY);
		this._available = false;
	}

	init() {
		this.reset(0, 0);
		this._available = true;
		return this;
	}

	game_update(g) {
		this.visible = this._available;
		for (let i = 0; i < g._player_balls.length; i++) {
			const itr_playerball = g._player_balls.members[i];
			if (itr_playerball && itr_playerball.alive && this._available && this.is_hit_game_object(itr_playerball)) {
				this._available = false;
				g._keys++;
				g._chatmanager.push_message(itr_playerball.get_name() + ' has found a key!');
				FlxG.play(Resource.SFX_POWERUP);
				GameEngineState.particle_cons(RotateFadeParticle, g._particles)
					.init(this.get_center().x, this.get_center().y, Resource.KEY)
					.p_set_vr(Util.float_random(-30, 30))
					.p_set_alpha(0.8, 0)
					.p_set_velocity(0, -6)
					.p_set_ctspeed(0.025);
			}
		}
	}
}
