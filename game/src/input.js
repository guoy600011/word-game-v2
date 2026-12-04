// Input: the player's own keyboard, and an on-screen keyboard under the
// tiles for the mouse. Letters go to the game, Enter submits the draft,
// Backspace undoes the pending change, and the arrow keys move the tile
// selection. Nothing here knows the rules; it only reports keys.

const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

/**
 * Build the on-screen keyboard into `container` and listen on the window.
 * Handlers: onLetter(letter), onEnter(), onUndo(), onMove(delta).
 * Returns a stop function that removes the window listener.
 */
export function createInput(container, handlers) {
  for (const row of ROWS) {
    const line = document.createElement('div');
    line.className = 'kb-row';
    for (const letter of row) {
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'kb-key';
      key.textContent = letter;
      key.addEventListener('click', () => handlers.onLetter(letter));
      line.appendChild(key);
    }
    if (row === ROWS[ROWS.length - 1]) {
      const undo = document.createElement('button');
      undo.type = 'button';
      undo.className = 'kb-key kb-wide';
      undo.textContent = '⌫ Undo';
      undo.addEventListener('click', () => handlers.onUndo());
      line.appendChild(undo);
      const enter = document.createElement('button');
      enter.type = 'button';
      enter.className = 'kb-key kb-wide kb-enter';
      enter.textContent = 'Enter ⏎';
      enter.addEventListener('click', () => handlers.onEnter());
      line.appendChild(enter);
    }
    container.appendChild(line);
  }

  function onKeyDown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (/^[a-zA-Z]$/.test(event.key)) handlers.onLetter(event.key.toUpperCase());
    else if (event.key === 'Enter') handlers.onEnter();
    else if (event.key === 'Backspace') {
      event.preventDefault();
      handlers.onUndo();
    } else if (event.key === 'ArrowLeft') handlers.onMove(-1);
    else if (event.key === 'ArrowRight') handlers.onMove(1);
  }
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
}
