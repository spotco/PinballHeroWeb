import { FlxGroup } from '../flixel/index.js';

export class MountainRange extends FlxGroup {
	constructor() {
		super();
		this._level = 0;
		this.mountains = null;
	}

	init(Mountains) {
		this.revive();
		this.mountains = Mountains;
		this.mountains.createSprites(this);
		return this;
	}
}
