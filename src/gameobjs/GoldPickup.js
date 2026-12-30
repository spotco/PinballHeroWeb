import { FlxPoint, FlxG } from '../flixel/index.js';
import { GameObject } from '../GameObject.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';

export class GoldPickup extends GameObject {
	constructor() {
		super();
		this._ct = 0;
		this._vel = new FlxPoint();
		this._flash_ct = 0;
		this._magneted_hero = null;
		this._type = 0;
		this._fadeout_speed = 0;
		this._ignore_ct = 0;
		this._picked_up = false;
	}

	init(x, y, scf = 1) {
		this.reset(0, 0);
		this.loadGraphic(Resource.GOLD, true, false, 19, 18);
		this.addAnimation('play', [0, 1, 2, 3], 5);
		this.play('play');
		this._fadeout_speed = 0.001;
		this.reset(x, y);

		this._ct = 0;
		this._vel.x = Util.float_random(-6 * scf, 6 * scf);
		this._vel.y = Util.float_random(-6 * scf, 6 * scf);
		this._magneted_hero = null;
		this._picked_up = false;
		this._ignore_ct = 10;
		this._flash_ct = 0;
		this.alpha = 1;
		this.set_scale(0.5);
		return this;
	}

	game_update(g) {
		if (this._magneted_hero != null && !this._magneted_hero.alive) this._magneted_hero = null;
		if (this._ignore_ct <= 0) {
			for (let i_playerball = g._player_balls.length - 1; i_playerball >= 0; i_playerball--) {
				const itr_playerball = g._player_balls.members[i_playerball];
				if (itr_playerball && itr_playerball.alive) {
					const dist = Util.pt_dist(this.x, this.y, itr_playerball.get_center().x, itr_playerball.get_center().y);
					if (dist < 15) {
						if (!this._picked_up) {
							this._picked_up = true;
							g.pickup_gold();
							FlxG.play(Resource.SFX_COLLECT_1);
						}
						break;
					} else if (dist < 50) {
						this._magneted_hero = itr_playerball;
						break;
					}
				}
			}
		} else {
			this._ignore_ct--;
		}

		this.x += this._vel.x;
		this.y += this._vel.y;

		if (this._magneted_hero != null) {
			const player = this._magneted_hero.get_center();
			const v = Util.normalized(player.x - this.x, player.y - this.y);
			v.scaleBy(Math.max(9, Util.point_dist(player.x, player.y, this.x, this.y) / 200 * 5 + 5.5));
			this._vel.x = v.x;
			this._vel.y = v.y;
		} else {
			this._vel.x *= 0.95;
			this._vel.y *= 0.95;
		}

		this._ct += this._fadeout_speed;
		this._flash_ct++;
		if (this._ct > 0.7) {
			if (this._flash_ct % 10 === 0) {
				this.alpha = this.alpha === 1 ? 0.6 : 1;
			}
		} else {
			this.alpha = 1;
		}
		if (this._ct >= 1) {
			this._picked_up = true;
		}
	}

	should_remove(g) { return this._picked_up; }

	do_remove(g) {
		this.kill();
	}
}
