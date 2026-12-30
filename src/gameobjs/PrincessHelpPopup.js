import { FlxPoint } from '../flixel/index.js';
import { GameObject } from '../GameObject.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';

export class PrincessHelpPopup extends GameObject {
	constructor() {
		super();
		this.loadGraphic(Resource.PRINCESS_HELP, true, false, 101, 90);
		this.addAnimation('play', [0, 1], 3);
		this._ct = Util.float_random(5, 30);
		this._yoff = 0;
		this._tar_alpha = 1;
		this._kill = true;
		this._castle_pos = new FlxPoint();
	}

	init() {
		this.reset(0, 0);
		this._kill = false;
		this.play('play');
		this._tar_alpha = 1;
		this.alpha = 1;
		this.visible = false;
		return this;
	}

	game_update(g) {
		this._ct++;
		this._yoff = Util.drp(this._yoff, 0, 5);
		if (this._ct > 45) {
			this._yoff = -15;
			this._ct = 0;
		}
		this.set_centered_position(this._castle_pos.x + 60, this._castle_pos.y - 75 + this._yoff);
		this.alpha = Util.drp(this.alpha, this._tar_alpha, 5);
	}

	should_remove(g) {
		return this._kill;
	}

	set_castle_pos(x, y) {
		this._castle_pos.x = x;
		this._castle_pos.y = y;
		this.visible = true;
	}
}
