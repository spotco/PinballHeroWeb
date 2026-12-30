import { FlxPoint } from '../flixel/index.js';

export class Line {
  constructor(Start, End) {
    this.start = Start;
    this.end = End;
  }

  getRadians() {
    return Math.atan2(this.end.y - this.start.y, this.end.x - this.start.x);
  }

  getSlope() {
    return (this.end.y - this.start.y) / (this.end.x - this.start.x);
  }

  static getVertIntersection(vert, horiz) {
    const x1 = horiz.start.x;
    const y1 = horiz.start.y;
    const x3 = vert.start.x;
    const m1 = horiz.getSlope();
    if (!Number.isFinite(m1)) {
      return null;
    }
    const result = new FlxPoint(x3, m1 * (x3 - x1) + y1);
    if (vert.inBoundingBox(result) && horiz.inBoundingBox(result)) {
      return result;
    }
    return null;
  }

  static getIntersection(line1, line2) {
    const m1 = line1.getSlope();
    const m2 = line2.getSlope();

    if (m1 === Number.POSITIVE_INFINITY || m1 === Number.NEGATIVE_INFINITY) {
      return Line.getVertIntersection(line1, line2);
    }
    if (m2 === Number.POSITIVE_INFINITY || m2 === Number.NEGATIVE_INFINITY) {
      return Line.getVertIntersection(line2, line1);
    }
    if (Number.isNaN(m1) || Number.isNaN(m2)) {
      return null;
    }
    if (Math.abs(m1 - m2) < 1e-9) {
      return null;
    }

    const x1 = line1.start.x;
    const y1 = line1.start.y;
    const x3 = line2.start.x;
    const y3 = line2.start.y;

    const pointX = (y3 - y1 + m1 * x1 - m2 * x3) / (m1 - m2);
    const pointY = y1 + m1 * (pointX - x1);

    const result = new FlxPoint(pointX, pointY);
    if (line1.inBoundingBox(result) && line2.inBoundingBox(result)) {
      return result;
    }
    return null;
  }

  inBoundingBox(point) {
    const minX = Math.min(this.start.x, this.end.x) - 0.01;
    const minY = Math.min(this.start.y, this.end.y) - 0.01;
    const maxX = Math.max(this.start.x, this.end.x) + 0.01;
    const maxY = Math.max(this.start.y, this.end.y) + 0.01;

    return (
      minX <= point.x && point.x <= maxX &&
      minY <= point.y && point.y <= maxY
    );
  }
}
