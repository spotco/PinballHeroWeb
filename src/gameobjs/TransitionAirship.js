import { FlxGroup, FlxPoint, FlxSprite } from '../flixel/index.js';
import { Resource } from '../Resource.js';

export class TransitionAirship extends FlxGroup {
	constructor(g) {
		super();
		this._shadow = new FlxSprite();
		this._shadow.loadGraphic(Resource.AIRSHIP_SHADOW);
		this._shadow.cameras = [g._gamecamera];
		this.add(this._shadow);

		this._ship = new FlxSprite();
		this._ship.loadGraphic(Resource.AIRSHIP, true, false, 171, 126);
		this._ship.addAnimation('play', [0, 1], 10);
		this._ship.play('play');
		this._ship.cameras = [g._gamecamera];
		this.add(this._ship);

		this._hei = 0;
		this._hei_max = 125;
		this._hei_theta = 0;
		this._transition_t = 0;
		this._transition_initial_pos = new FlxPoint();
		this._pos = new FlxPoint();
		this._mode = 0;
	}

	set_position(x, y) {
		this._hei_theta += 0.1;
		this._ship.set_position(x - this._ship.width / 2, y - this._ship.height - this._hei + Math.sin(this._hei_theta) * 5);
		this._shadow.set_scale((1 - (this._hei / this._hei_max)) * 0.2 + 0.6);
		this._shadow.set_position(x - this._shadow.width / 2, y - this._shadow.height / 2);
		this._pos.x = x;
		this._pos.y = y;
	}
}
