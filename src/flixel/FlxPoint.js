export class FlxPoint {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  make(x = 0, y = 0) {
    this.x = x;
    this.y = y;
    return this;
  }

  copyFrom(point) {
    this.x = point.x;
    this.y = point.y;
    return this;
  }

  copyTo(point = null) {
    if (point === null) {
      point = new FlxPoint();
    }
    point.x = this.x;
    point.y = this.y;
    return point;
  }
}
