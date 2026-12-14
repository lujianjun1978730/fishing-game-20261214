// Keyboard + mouse input, translated into game actions. One press means
// "act" (start / charge / hook / dismiss) and holding matters for charging
// the cast and reeling, so press and release are reported separately.

export function attachInput(canvas, handlers) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointermove', (event) => handlers.onAim(toGame(event)));
  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture(event.pointerId);
    handlers.onPress(toGame(event));
  });
  canvas.addEventListener('pointerup', () => handlers.onRelease());

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      handlers.onPress(null);
    } else if (key === 'arrowleft' || key === 'a') handlers.onNudgeAim(-2.5);
    else if (key === 'arrowright' || key === 'd') handlers.onNudgeAim(2.5);
    else if (key === 'e') handlers.onSell();
    else if (key === 'r') handlers.onRestart();
    else if (key === 'h') handlers.onHelp();
    else if (key === 'm') handlers.onMute();
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === ' ') handlers.onRelease();
  });
}
