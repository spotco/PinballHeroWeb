import { FlxPoint } from '../flixel/index.js';
import { GameObject } from '../GameObject.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';

export class CutSceneObject extends GameObject {
	constructor() {
		super();
		this._actual_pos = new FlxPoint();
		this._is_talk = false;
		this._ct = 0;
	}

	init() {
		this.reset(0, 0);
		this.destroyAnims();
		this.set_scale(1);
		this.alpha = 1;
		this.angle = 0;
		this._is_talk = false;
		this._ct = 0;
		return this;
	}

	load_princess_anim() {
		this.loadGraphic(Resource.PRINCESS);
		return this;
	}

	load_hero_anim(spawn_ct) {
		this.destroyAnims();
		if (spawn_ct === 0) {
			this.loadGraphic(Resource.PLAYER, true, false, 45, 52);
			this.addAnimation('walk', [2, 3], 5);
		} else if (spawn_ct === 1) {
			this.loadGraphic(Resource.PLAYER_WIZARD, true, false, 46, 48);
			this.addAnimation('walk', [0, 1], 5);
		} else if (spawn_ct === 2) {
			this.loadGraphic(Resource.PLAYER_ARCHER, true, false, 46, 73);
			this.addAnimation('walk', [0, 1], 5);
		} else {
			this.loadGraphic(Resource.PLAYER_KNIGHT, true, false, 46, 68);
			this.addAnimation('walk', [0, 1], 5);
		}
		this.play('walk');
		return this;
	}

	load_dog_anim() {
		this.loadGraphic(Resource.DOG);
		return this;
	}

	load_old_man_anim() {
		this.loadGraphic(Resource.OLD_MAN);
		return this;
	}

	load_bones_anim() {
		this.loadGraphic(Resource.BONES);
		return this;
	}

	set_talk() {
		this._actual_pos.x = this.x;
		this._actual_pos.y = this.y;
		this._is_talk = true;
		return this;
	}

	game_update(g) {
		this._ct++;
		if (this._is_talk) {
			if (g._hud._castle_finish_ui.visible && !g._hud._castle_finish_text_scroll.finished()) {
				if (this._ct % 15 === 0) {
					this.y -= 10;
				}
			}
			this.y = Util.drp(this.y, this._actual_pos.y, 5);
		}
	}
}
