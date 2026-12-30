import { FlxSprite, FlxState, FlxG } from './flixel/index.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { GameEngineState } from './GameEngineState.js';

export class MainMenuState extends FlxState {
	constructor() {
		super();
		this._text = null;
		this._ct = 0;
		this._last = true;
	}

	create() {
		const img = new FlxSprite(0, 0, Resource.TITLE_SCREEN);
		this.add(img);
		this._text = new FlxSprite(750, 250, Resource.TITLE_TEXT);
		this.add(this._text);
		Util.play_bgm(Resource.BGM_MENU);
	}

	update() {
		super.update();
		if ((!this._last && FlxG.keys.any()) || FlxG.mouse.justReleased() || FlxG.screenTapped()) {
			const save = Util.load_save();
			Util.save_progress({ runsStarted: (save.runsStarted || 0) + 1 });
			GameEngineState._current_level = 0;
			FlxG.play(Resource.SFX_POWERUP);
			FlxG.switchState(new GameEngineState());
			return;
		}
		this._last = FlxG.keys.any();
		this._ct++;
		if (this._ct > 40) {
			this._ct = 0;
			if (this._text) this._text.visible = !this._text.visible;
		}
	}
}
