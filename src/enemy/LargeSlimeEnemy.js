import { BaseEnemyGameObject } from './BaseEnemyGameObject.js';
import { Resource } from '../Resource.js';

export class LargeSlimeEnemy extends BaseEnemyGameObject {
	constructor() {
		super();
		this.loadGraphic(Resource.SLIME2, true, false, 104, 78);
		this.addAnimation('stand', [0, 1, 2, 1], 5);
		this.addAnimation('attack', [0, 1, 2, 1], 15);
		this.play('stand');
	}

	get_name() {
		return 'Oversized Angry Slime';
	}

	get_max_hitpoints() { return 15; }
	get_gold_drop() { return 10; }
	get_damage() { return 1; }
}
