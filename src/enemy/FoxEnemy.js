import { BaseEnemyGameObject } from './BaseEnemyGameObject.js';
import { Resource } from '../Resource.js';

export class FoxEnemy extends BaseEnemyGameObject {
	constructor() {
		super();
		this.loadGraphic(Resource.FOX, true, false, 71, 76);
		this.addAnimation('stand', [5, 6, 7, 8], 5);
		this.addAnimation('attack', [0, 1, 2, 3], 5);
		this.play('stand');
	}

	get_name() {
		return 'Foolish Fox';
	}

	get_max_hitpoints() { return 5; }
	get_gold_drop() { return 5; }
	get_damage() { return 1; }
}
