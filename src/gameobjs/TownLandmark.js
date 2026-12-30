import { FlxPoint, FlxG } from '../flixel/index.js';
import { Landmark } from './Landmark.js';
import { Resource } from '../Resource.js';
import { Util } from '../Util.js';

export class TownLandmark extends Landmark {
	static NAMES = [
		'Townsend',
		'Bloomingdale',
		'Medina',
		'Cornelia',
		'Midgard',
		'Balamb',
		'Zanarkand',
		'Nibelheim',
		'Besaid',
		'Gaia',
		'Tokyo-3',
		'Nalbina',
		'Narche',
		'Rabanastre',
		'Lindblum',
		'Eruyt',
		'Lunatic Pandora',
		'Alexandria',
		'Baron',
		'Sacae',
		'Cyrodil',
		'Figaro'
	];

	constructor() {
		super();
		this.loadGraphic(Resource.TOWN);
		this._name = '';
	}

	init() {
		this.reset(0, 0);
		this.landmark_init();
		this._name = TownLandmark.NAMES[Math.floor(Util.float_random(0, TownLandmark.NAMES.length - 1))];
		return this;
	}

	game_update(g) {
		if (this === g._current_town) {
			for (let i = 0; i < g._player_balls.length; i++) {
				const itr_playerball = g._player_balls.members[i];
				if (itr_playerball && itr_playerball.alive && itr_playerball._launched_ct > 50 && this.is_hit_game_object(itr_playerball)) {
					itr_playerball.kill();
					if (itr_playerball._healthbar != null) g._healthbars.remove(itr_playerball._healthbar);
					itr_playerball._healthbar = null;
					g.add_ball(itr_playerball.get_center().x, itr_playerball.get_center().y, itr_playerball._spawn_ct);
					g._chatmanager.push_message(itr_playerball.get_name() + ' has returned back to the town of ' + this._name + '.');
				}
			}
		} else {
			for (let i = 0; i < g._player_balls.length; i++) {
				const itr_playerball = g._player_balls.members[i];
				if (itr_playerball && itr_playerball.alive && itr_playerball._launched_ct > 50 && this.is_hit_game_object(itr_playerball)) {
					g._current_town = this;
					g._chatmanager.push_message('Discovered the town of ' + this._name + '!');
					FlxG.play(Resource.SFX_POWERUP);
				}
			}
		}
	}

	get_center() {
		return new FlxPoint(this.x + 49, this.y + 58);
	}
}
