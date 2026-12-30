import { FlxPoint } from './flixel/index.js';

export class CameraFocusEvent {
  static PRIORITY_GAMECUTSCENE = 1;
  static PRIORITY_REGULAR = 0;

  constructor(x, y, ct, zoom, priority = 0) {
    this._position = new FlxPoint(x, y);
    this._priority = priority;
    this._zoom_tar = zoom;
    this._ct = ct;
  }
}
