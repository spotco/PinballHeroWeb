import { FlxBasic } from './FlxBasic.js';

export class FlxGroup extends FlxBasic {
  static ASCENDING = -1;
  static DESCENDING = 1;

  static add_offset_to_all(group, x, y) {
    for (let i = 0; i < group.members.length; i++) {
      const o = group.members[i];
      if (!o) continue;
      if (o instanceof FlxGroup) {
        FlxGroup.add_offset_to_all(o, x, y);
      } else if (typeof o.x === 'number' && typeof o.y === 'number') {
        o.x += x;
        o.y += y;
      }
    }
  }

  constructor() {
    super();
    this.members = [];
  }

  get length() {
    return this.members.length;
  }

  add(obj) {
    if (!obj) return obj;
    if (this.members.indexOf(obj) >= 0) return obj;
    this.members.push(obj);
    return obj;
  }

  remove(obj, splice = true) {
    const idx = this.members.indexOf(obj);
    if (idx < 0) return null;
    if (splice) {
      this.members.splice(idx, 1);
    } else {
      this.members[idx] = null;
    }
    return obj;
  }

  countLiving() {
    let count = 0;
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && m.exists && m.alive) {
        count++;
      }
    }
    return count;
  }

  getFirstAvailable(ObjectClass = null) {
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && !m.exists && (!ObjectClass || m instanceof ObjectClass)) {
        return m;
      }
    }
    return null;
  }

  setAll(variableName, value, recurse = true) {
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (!m) continue;
      if (recurse && m instanceof FlxGroup) {
        m.setAll(variableName, value, recurse);
      } else {
        m[variableName] = value;
      }
    }
  }

  sort(index = 'y', order = FlxGroup.ASCENDING) {
    const orderMult = order === FlxGroup.ASCENDING ? 1 : -1;
    this.members.sort((a, b) => {
      if (a === b) return 0;
      if (!a) return 1;
      if (!b) return -1;
      const va = a[index];
      const vb = b[index];
      if (va === vb) return 0;
      if (va === undefined || va === null) return 1;
      if (vb === undefined || vb === null) return -1;
      return va < vb ? -orderMult : orderMult;
    });
  }

  update() {
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && m.exists && m.active) {
        m.preUpdate();
        m.update();
        m.postUpdate();
      }
    }
  }

  draw(ctx, camera) {
    if (!this.visible || !this.exists) return;
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && m.exists && m.visible) {
        m.draw(ctx, camera);
      }
    }
  }

  clear() {
    this.members.length = 0;
  }

  kill() {
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m && m.exists) {
        m.kill();
      }
    }
    super.kill();
  }

  destroy() {
    for (let i = 0; i < this.members.length; i++) {
      const m = this.members[i];
      if (m) m.destroy();
    }
    this.members.length = 0;
    super.destroy();
  }
}
