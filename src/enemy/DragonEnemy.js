import { BaseEnemyGameObject } from './BaseEnemyGameObject.js';
import { Resource } from '../Resource.js';

export class DragonEnemy extends BaseEnemyGameObject {
	constructor() {
		super();
		this.loadGraphic(Resource.DRAGON, true, false, 170, 155);
		this.addAnimation('stand', [0, 1, 2, 3, 4, 5, 6], 5);
		this.addAnimation('attack', [0, 1, 2, 3, 4, 5, 6], 5);
		this.play('stand');
	}

	get_name() {
		return 'Super Final Boss Dragon';
	}

	get_max_hitpoints() { return 30; }
	get_gold_drop() { return 15; }
	get_damage() { return 3; }
}
