import { FlxGroup, FlxSprite } from './flixel/index.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { ScrollText } from './ScrollText.js';

export class ChatManager extends FlxGroup {
  constructor(g) {
    super();
    this._chat_cover = new FlxSprite(0, 500 - 30, Resource.CHAT_COVER);
    this._chat_cover.cameras = [g._hudcamera];
    this.add(this._chat_cover);

    this._text = Util.cons_text(10, 473, '', 0xFFFFFF, 20, 1000);
    this._text.cameras = this._chat_cover.cameras;
    this.add(this._text);

    this._text_scroll = new ScrollText(this._text, '', 1);

    this._messages = [];
    this._chat_cover_vis_mlt = 1;
    this._spd = 50;
    this._ct = 0;
  }

  push_message(msg) {
    while (this._messages.length > 4) {
      this._messages.shift();
    }
    this._messages.push(msg);
  }

  clear_messages() {
    this._messages.length = 0;
    this._text_scroll.clear();
    this._chat_cover.alpha = 0;
    this._text.alpha = 0;
  }

  game_update(g) {
    if (this._ct <= 0 && this._messages.length > 0 && this._text_scroll.finished()) {
      this._text_scroll.load(this._messages.shift());
    } else if (this._text_scroll.finished()) {
      this._ct--;
      if (this._messages.length > 0 && this._ct > 60) {
        this._ct = 60;
      }
      if (this._ct <= 60) {
        this._chat_cover.alpha -= 0.1;
        this._text.alpha -= 0.1;
        this._chat_cover.alpha *= this._chat_cover_vis_mlt;
      }
    } else {
      this._chat_cover.alpha = 1;
      this._text.alpha = 1;
      if (this._messages.length > 0) {
        this._ct = 100;
      } else {
        this._ct = 200;
      }
      this._text_scroll._update();
      this._chat_cover.alpha *= this._chat_cover_vis_mlt;
    }
  }
}
