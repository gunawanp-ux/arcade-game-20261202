// Emberfall — Lantern Keeper: keyboard, mouse and touch input.
// One file, one job: turn raw events into one clean intent per frame.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.left = false;
    this.right = false;
    this.mouseX = null;
    this.mouseActive = false;
    this.pressedKeys = new Set();
    this.clicked = false;
    this.onFirstGesture = null;

    window.addEventListener('keydown', (event) => {
      if (['ArrowLeft', 'ArrowRight', 'Space'].includes(event.key)) event.preventDefault();
      if (!event.repeat) this.pressedKeys.add(event.key);
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') this.left = true;
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') this.right = true;
      this.gesture();
    });
    window.addEventListener('keyup', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') this.left = false;
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') this.right = false;
    });
    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
      this.mouseActive = true;
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
      this.mouseActive = true;
      this.clicked = true;
      this.gesture();
    });
    window.addEventListener('blur', () => {
      this.left = false;
      this.right = false;
    });
  }

  gesture() {
    if (this.onFirstGesture) {
      const fn = this.onFirstGesture;
      this.onFirstGesture = null;
      fn();
    }
  }

  // -1, 0 or +1 from the keys, for this frame.
  axis() {
    return (this.right ? 1 : 0) - (this.left ? 1 : 0);
  }

  // True once for each fresh key press; consumed by the caller.
  wasPressed(key) {
    if (this.pressedKeys.has(key)) {
      this.pressedKeys.delete(key);
      return true;
    }
    return false;
  }

  // True once per click; consumed by the caller.
  wasClicked() {
    if (this.clicked) {
      this.clicked = false;
      return true;
    }
    return false;
  }

  clearPressed() {
    this.pressedKeys.clear();
    this.clicked = false;
  }
}
