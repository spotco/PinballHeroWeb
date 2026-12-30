import { FlxG } from '../flixel/index.js';
import { GameObject } from '../GameObject.js';
import { RotateFadeParticle } from '../particles/RotateFadeParticle.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';
import { GameEngineState } from '../GameEngineState.js';

export class GateLandmark extends GameObject {
	static STAR_COLORS = [0x80D5D5, 0xBFEAEA, 0xFFFFFF, 0x71DD55, 0xA6EA95, 0x9FDFDF, 0xF1F163];

	constructor() {
		super();
		this.loadGraphic(Resource.GATE);
		this._active = true;
		this._path = null;
	}

	init(path) {
		this.reset(0, 0);
		this._active = true;
		this._path = path;
		this._path._on_trigger = this;
		this.angle = 0;
		this.set_scale(1);
		return this;
	}

	_on_trigger(g) {
		if (g._keys > 0) {
			g._keys--;
			this._path._active = false;
			this._active = false;
			for (let j = 0; j < 40; j++) {
				GameEngineState.particle_cons(RotateFadeParticle, g._particles)
					.init(this.get_center().x + Util.float_random(-80, 80), this.get_center().y + Util.float_random(-80, 80), Resource.SPARKLE)
					.p_set_scale(Util.float_random(0.5, 0.8))
					.p_set_delay(Util.float_random(0, 10))
					.p_set_alpha(0.8, 0)
					.p_set_vr(Util.float_random(-20, 20))
					.p_set_ctspeed(0.025)
					.p_set_color(GateLandmark.STAR_COLORS[Math.floor(Math.random() * GateLandmark.STAR_COLORS.length)]);
			}
			if (g._player_balls.countLiving() === 1) FlxG.shake(0.01, 0.1);
			FlxG.play(Resource.SFX_POWERUP);
			return true;
		} else {
			this.set_scale(1.6);
			return false;
		}
	}

	game_update(g) {
		this.visible = this._active;
		this.set_scale(Util.drp(this.scale.x, 1, 7));
	}
}
