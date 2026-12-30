import { FlxSprite, FlxState, FlxG } from './flixel/index.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { MainMenuState } from './MainMenuState.js';

export class GameEndState extends FlxState {
	constructor() {
		super();
		this._ct = 0;
		this._last = true;
	}

	create() {
		const img = new FlxSprite();
		img.makeGraphic(1000, 500, 0xFF000000);
		this.add(img);

		const text = Util.cons_text(0, 200, 'The End', 0xFFFFFF, 64, 1000);
		text.alignment = 'center';
		this.add(text);

		const text2 = Util.cons_text(0, 300, 'Thanks for playing!', 0xFFFFFF, 32, 1000);
		text2.alignment = 'center';
		this.add(text2);

		Util.play_bgm(Resource.BGM_MENU);
	}

	update() {
		super.update();
		if ((!this._last && FlxG.keys.any()) || FlxG.mouse.justReleased() || FlxG.screenTapped()) {
			FlxG.switchState(new MainMenuState());
			FlxG.play(Resource.SFX_POWERUP);
			return;
		}
		this._last = FlxG.keys.any();
	}
}
