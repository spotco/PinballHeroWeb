export class ScrollText {
  constructor(text, words = 'test', spd = 5) {
    this._text = text;
    this._words = words;
    this._buf = '';
    this._ct = 0;
    this._spd = spd;
    this._chars_per_tick = 5;
    this._text.text = this._buf;
  }

  load(words, spd = 5) {
    this._buf = '';
    this._ct = 0;
    this._spd = spd;
    this._text.text = this._buf;
    this._words = words;
  }

  _update() {
    this._ct++;
    if (this._ct >= this._spd) {
      this._ct = 0;
      let tmp = 0;
      while (this._words.length > this._buf.length) {
        this._buf += this._words.charAt(this._buf.length);
        tmp++;
        if (tmp >= this._chars_per_tick) break;
      }
      this._text.text = this._buf;
    }
  }

  finished() {
    return this._buf.length === this._words.length;
  }

  clear() {
    this._buf = '';
    this._words = '';
    this._text.text = '';
  }
}
