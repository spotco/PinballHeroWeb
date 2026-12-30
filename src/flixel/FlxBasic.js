export class FlxBasic {
  constructor() {
    this.exists = true;
    this.active = true;
    this.visible = true;
    this.alive = true;
    this.cameras = null;
  }

  preUpdate() {}

  update() {}

  postUpdate() {}

  draw(ctx, camera) {}

  kill() {
    this.alive = false;
    this.exists = false;
  }

  revive() {
    this.alive = true;
    this.exists = true;
  }

  destroy() {
    this.cameras = null;
  }
}
