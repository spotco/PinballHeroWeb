import { BaseEnemyGameObject } from './BaseEnemyGameObject.js';
import { Resource } from '../Resource.js';

export class BearEnemy extends BaseEnemyGameObject {
	constructor() {
		super();
		this.loadGraphic(Resource.BEAR, true, false, 95, 71);
		this.addAnimation('stand', [0, 1, 2, 3], 5);
		this.addAnimation('attack', [4, 5, 6, 7, 8], 5);
		this.play('stand');
	}

	get_name() {
		return 'Big Bad Bear';
	}

	get_max_hitpoints() { return 12; }
	get_gold_drop() { return 10; }
	get_damage() { return 2; }
}
