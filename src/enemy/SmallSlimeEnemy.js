import { BaseEnemyGameObject } from './BaseEnemyGameObject.js';
import { Resource } from '../Resource.js';

export class SmallSlimeEnemy extends BaseEnemyGameObject {
	constructor() {
		super();
		this.loadGraphic(Resource.SLIME1, true, false, 53, 59);
		this.addAnimation('stand', [0, 1, 2, 1], 5);
		this.addAnimation('attack', [0, 1, 2, 1], 15);
		this.play('stand');
	}

	get_name() {
		return 'Generic Slime';
	}

	get_max_hitpoints() { return 4; }
	get_gold_drop() { return 3; }
	get_damage() { return 1; }
}
