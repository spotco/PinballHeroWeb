import { FlxBasic } from './FlxBasic.js';
import { FlxPoint } from './FlxPoint.js';

export class FlxObject extends FlxBasic {
  static LEFT = 0x0001;
  static RIGHT = 0x0010;
  static UP = 0x0100;
  static DOWN = 0x1000;

  constructor(x = 0, y = 0, width = 0, height = 0) {
    super();
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.velocity = new FlxPoint(0, 0);
    this.scrollFactor = new FlxPoint(1, 1);
    this.health = 1;
  }

  reset(X, Y) {
    this.revive();
    this.x = X;
    this.y = Y;
    this.velocity.x = 0;
    this.velocity.y = 0;
  }

  getMidpoint(point = null) {
    if (point === null) {
      point = new FlxPoint();
    }
    point.x = this.x + this.width * 0.5;
    point.y = this.y + this.height * 0.5;
    return point;
  }
}
