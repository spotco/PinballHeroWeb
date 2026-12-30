import { FlxGroup, FlxPoint, FlxSprite } from './flixel/index.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { ScrollText } from './ScrollText.js';

export class GameEngineHUD extends FlxGroup {
	constructor(g) {
		super();

		this._gameui = new FlxGroup();
		this._castle_finish_ui = new FlxGroup();
		this._gameover_ui = new FlxGroup();

		super.add(this._gameui);
		super.add(this._castle_finish_ui);
		super.add(this._gameover_ui);

		this._castle_transition_start = new FlxPoint();
		this._animct = 0;
		this._fadeout_then_hide_castle_finish = 0;
		this._gameover_ui_alpha = 0;
		this._castle_finish_ui_alpha = 0;
		this._castle_finish_ui_remaining_messages = [];
		this._tilt_bar_pct = 0;

		this._tiltBar = new FlxSprite(963, 0, Resource.HUD_TILTBAR).set_cameras([g._hudcamera]);
		this._tiltBar._customDraw = (ctx) => {
			const pct = Math.max(0, Math.min(1, this._tilt_bar_pct));
			const tar = Resource.getImage(pct >= 1.0 ? Resource.HUD_TILTBAR_FULL : Resource.HUD_TILTBAR);
			const empty = Resource.getImage(Resource.HUD_TILTBAR_EMPTY);
			if (!tar) return;
			const w = tar.naturalWidth || tar.width;
			const h = tar.naturalHeight || tar.height;
			ctx.drawImage(tar, 0, 0, w, h, 0, 0, w, h);
			if (empty && pct < 1.0) {
				const sy = h * pct;
				const sh = h - sy;
				if (sh > 0) {
					ctx.drawImage(empty, 0, sy, w, sh, 0, 0, w, sh);
				}
			}
		};
		this.add(this._tiltBar);

		this._tiltText = new FlxSprite(966, 20, Resource.HUD_TILTTEXT).set_cameras([g._hudcamera]);
		this.add(this._tiltText);

		this._keyImg = new FlxSprite(0, 0, Resource.KEY).set_cameras([g._hudcamera]);
		this.add(this._keyImg);

		this._keyText = Util.cons_text(42, 14, 'x 0', 0xFFFFFF, 24);
		this._keyText.cameras = [g._hudcamera];
		this.add(this._keyText);

		this._castle_finish_bar = new FlxSprite(0, 340, Resource.CASTLE_FINISH_COVER);
		this._castle_finish_bar.cameras = [g._hudcamera];
		this._castle_finish_ui.add(this._castle_finish_bar);

		this._castle_finish_text = Util.cons_text(0, 355, '', 0xFFFFFF, 24, 1000);
		this._castle_finish_text.cameras = [g._hudcamera];
		this._castle_finish_text.alignment = 'center';
		this._castle_finish_ui.add(this._castle_finish_text);

		this._castle_finish_text_scroll = new ScrollText(this._castle_finish_text, '', 2);
		this._castle_finish_text_scroll._chars_per_tick = 1;

		this._gameui.visible = true;
		this._castle_finish_ui.visible = false;
		this._gameover_ui.visible = false;

		this._tiltBar.visible = false;
		this._tiltText.visible = false;

		const gameoverScreen = new FlxSprite(0, 0, Resource.GAMEOVER_SCREEN);
		gameoverScreen.cameras = [g._hudcamera];
		this._gameover_ui.add(gameoverScreen);
	}

	game_update(g) {
		if (this._castle_finish_ui.visible) {
			if (this._fadeout_then_hide_castle_finish > 0) {
				this._fadeout_then_hide_castle_finish -= 0.1;
				this._castle_finish_ui.setAll('alpha', Math.max(0, this._fadeout_then_hide_castle_finish));
				if (this._fadeout_then_hide_castle_finish <= 0) {
					this._castle_finish_ui.visible = false;
				}
			} else {
				if (this._castle_finish_ui_alpha < 1) {
					this._castle_finish_ui_alpha += 0.1;
					this._castle_finish_ui.setAll('alpha', Math.min(1, this._castle_finish_ui_alpha));
				}
				if (this._castle_finish_ui_alpha > 0.8) {
					const prevf = this._castle_finish_text_scroll.finished();
					this._castle_finish_text_scroll._update();
					if (this._castle_finish_text_scroll.finished()) {
						if (!prevf) {
							this._animct = 60;
						} else {
							this._animct--;
							if (this._animct < 0) {
								if (this._castle_finish_ui_remaining_messages.length > 0) {
									this._castle_finish_text_scroll.load(this._castle_finish_ui_remaining_messages.shift());
								} else {
									g.transition_next_level();
									this._fadeout_then_hide_castle_finish = 1;
								}
							}
						}
					}
				}
			}
		} else if (this._gameui.visible) {
			if (g._keys > 0) {
				this._keyImg.visible = true;
				this._keyText.visible = true;
				this._keyText.text = 'x ' + g._keys;
			} else {
				this._keyImg.visible = false;
				this._keyText.visible = false;
			}
			this._animct++;
			if (g._tilt_count >= g._tilt_count_max) {
				if (this._animct % 20 === 0) {
					this._tiltText.visible = !this._tiltText.visible;
				}
			} else {
				this._tiltText.visible = false;
			}
			this.update_tiltbar(g._tilt_count / g._tilt_count_max);
			this._tiltBar.visible = g._player_balls.countLiving() > 0;
			this._tiltText.visible = this._tiltText.visible && (g._player_balls.countLiving() > 0);
		} else if (this._gameover_ui.visible) {
			if (this._gameover_ui_alpha < 1) {
				this._gameover_ui_alpha += 0.1;
			}
			this._gameover_ui.setAll('alpha', Math.min(1, this._gameover_ui_alpha));
		}
	}

	game_over() {
		this._gameui.visible = false;
		this._castle_finish_ui.visible = false;
		this._gameover_ui.visible = true;
		this._gameover_ui.setAll('alpha', 0);
		this._gameover_ui_alpha = 0;
	}

	show_castle_finish_message(g, msgs) {
		const list = msgs.slice();
		this._gameui.visible = false;
		this._fadeout_then_hide_castle_finish = 0;
		this._castle_finish_ui.visible = true;
		this._castle_finish_ui_remaining_messages.length = 0;
		this._castle_finish_text_scroll.load(list.shift());
		this._castle_finish_ui.setAll('alpha', 0);
		this._castle_finish_ui_alpha = 0;
		for (let i = 0; i < list.length; i++) {
			this._castle_finish_ui_remaining_messages.push(list[i]);
		}
	}

	add(Object) {
		return this._gameui.add(Object);
	}

	update_tiltbar(pct) {
		if (pct !== this._tilt_bar_pct) {
			this._tilt_bar_pct = pct;
		}
	}
}
