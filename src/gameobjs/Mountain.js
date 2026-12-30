import { FlxSprite } from '../flixel/index.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';

export class Mountain extends FlxSprite {
	constructor(X, Y) {
		super(X, Y);
		this.loadGraphic([Resource.MOUNTAIN_SMALL, Resource.MOUNTAIN_MED, Resource.MOUNTAIN_BIG][Util.int_random(0, 3)]);

		this.x -= this.width / 2;
		this.y -= this.height / 2;
	}

	hit(x, y) {
		if (Util.pt_dist(x, y, this.x, this.y) < 90) {
			this.set_scale(1 + Util.pt_dist(x, y, this.x + this.width / 2, this.y + this.height / 2) / 90);
		}
	}

	update() {
		this.set_scale(Util.drp(this.scale.x, 1, 10));
	}
}
