export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let mouseX = null;
  let mouseClicked = false;
  let touchX = null;

  function toCanvasX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * canvas.width;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    held.add(event.code);
    pressed.add(event.code);
    if (event.code === 'Space' || event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    held.clear();
  });
  canvas.addEventListener('mousemove', (event) => {
    mouseX = toCanvasX(event.clientX);
  });
  canvas.addEventListener('mousedown', (event) => {
    mouseX = toCanvasX(event.clientX);
    mouseClicked = true;
  });
  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    touchX = toCanvasX(event.touches[0].clientX);
    mouseClicked = true;
  }, { passive: false });
  canvas.addEventListener('touchmove', (event) => {
    event.preventDefault();
    touchX = toCanvasX(event.touches[0].clientX);
  }, { passive: false });

  return {
    isHeld(code) {
      return held.has(code);
    },
    wasPressed(code) {
      return pressed.has(code);
    },
    pointerX() {
      if (touchX !== null) return touchX;
      return mouseX;
    },
    wasClicked() {
      return mouseClicked;
    },
    endFrame() {
      pressed.clear();
      mouseClicked = false;
    }
  };
}
