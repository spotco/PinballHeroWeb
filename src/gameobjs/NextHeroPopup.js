import { FlxGroup, FlxPoint, FlxSprite, FlxText } from '../flixel/index.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';

export class NextHeroPopup extends FlxGroup {
	constructor(g) {
		super();
		this._bubble = new FlxSprite(0, 0, Resource.NEXTHERO_POPUP);
		this.add(this._bubble);
		this._toptext = new FlxText(0, 0, 80, 'NEXT');
		this._toptext.color = 0x444444;
		this._toptext.size = 12;
		this.add(this._toptext);
		this._bottomtext = new FlxText(0, 0, 120, '');
		this._bottomtext.color = 0x000000;
		this._bottomtext.size = 24;
		this.add(this._bottomtext);
		this.set_alpha(0.8);
		this._bubble.cameras = this._toptext.cameras = this._bottomtext.cameras = [g._gamecamera];

		this._town_pos = new FlxPoint();
		this.offset_y = 0;
		this.theta = Util.float_random(5, 30);
	}

	set_town_position(x, y) {
		this._town_pos.x = x;
		this._town_pos.y = y;
	}

	update_positions() {
		this._bubble.set_position(this._town_pos.x, this._town_pos.y + this.offset_y);
		this._toptext.set_position(this._town_pos.x + 36, this._town_pos.y + 25 + this.offset_y);
		this._bottomtext.set_position(this._town_pos.x + 55, this._town_pos.y + 45 + this.offset_y);
	}

	set_alpha(n) {
		this._bubble.alpha = n;
		this._toptext.alpha = n;
		this._bottomtext.alpha = n;
	}

	get_alpha() {
		return this._bubble.alpha;
	}

	game_update(g) {
		this.set_town_position(g._current_town.get_center().x - 65, g._current_town.get_center().y - 135);
		this.update_positions();

		this.theta++;
		this.offset_y = Util.drp(this.offset_y, 0, 5);
		if (this.theta > 40) {
			this.offset_y = -10;
			this.theta = 0;
		}

		if (this._bottomtext.text !== String(g._gold_until_next_ball)) {
			this._bottomtext.text = String(g._gold_until_next_ball);
		}
	}
}
