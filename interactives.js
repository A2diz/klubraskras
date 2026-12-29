const paletteDefaults = ['#d8897b', '#b79abb', '#a4b69e', '#edca78', '#c9825d', '#668b9b', '#e6a5a4', '#85759c'];
const palette = [...paletteDefaults];
const swatches = document.querySelector('.custom-colors');
const wheel = document.querySelector('.color-wheel');
const result = document.querySelector('.palette-result');
const resultColors = [];

function updateWheel() {
  if (!wheel) return;
  const step = 100 / palette.length;
  const stops = palette.map((color, index) => `${color} ${index * step}% ${(index + 1) * step}%`).join(', ');
  wheel.style.background = `conic-gradient(${stops})`;
  swatches.replaceChildren();
  palette.forEach((color, index) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'custom-color-chip';
    chip.style.setProperty('--chip-color', color);
    chip.setAttribute('aria-label', `Удалить оттенок ${color} из колеса`);
    chip.title = `${color} · нажми, чтобы убрать`;
    chip.addEventListener('click', () => {
      if (palette.length <= 3) return;
      palette.splice(index, 1);
      updateWheel();
    });
    swatches.append(chip);
  });
}

function colorHarmony(base) {
  const hsl = (hex) => {
    const n = Number.parseInt(hex.slice(1), 16);
    const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    const l = (max + min) / 2;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : .25;
    return { h, s, l };
  };
  const hex = (h, s, l) => {
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    const [r, g, b] = h < 60 ? [c,x,0] : h < 120 ? [x,c,0] : h < 180 ? [0,c,x] : h < 240 ? [0,x,c] : h < 300 ? [x,0,c] : [c,0,x];
    return `#${[r,g,b].map(v => Math.round((v + m) * 255).toString(16).padStart(2,'0')).join('')}`;
  };
  const origin = hsl(base);
  const patterns = [[0, 30, -30, 150, 210], [0, 20, -20, 180, 160], [0, 60, -60, 180, 200]];
  const offsets = patterns[Math.floor(Math.random() * patterns.length)];
  const tones = [.43, .52, .61, .69, .77];
  const colors = offsets.map((offset, i) => hex((origin.h + offset + 360) % 360, Math.min(.75, Math.max(.32, origin.s + (Math.random() - .5) * .18)), tones[i]));
  return [...new Set(colors)];
}

function showPalette(colors, label) {
  if (!result) return;
  result.replaceChildren();
  const heading = document.createElement('strong');
  heading.textContent = label;
  result.append(heading);
  colors.forEach((color) => {
    const swatch = document.createElement('span');
    swatch.className = 'result-swatch';
    swatch.style.setProperty('--swatch-color', color);
    swatch.title = color;
    swatch.textContent = color.toUpperCase();
    result.append(swatch);
  });
}

document.querySelector('.palette-add')?.addEventListener('click', () => {
  const input = document.querySelector('#custom-color');
  if (input && !palette.includes(input.value) && palette.length < 16) palette.push(input.value);
  updateWheel();
});

document.querySelector('.palette-spin')?.addEventListener('click', (event) => {
  const button = event.currentTarget;
  button.disabled = true;
  wheel?.classList.remove('spinning');
  void wheel?.offsetWidth;
  wheel?.classList.add('spinning');
  window.setTimeout(() => {
    const base = palette[Math.floor(Math.random() * palette.length)];
    let colors = colorHarmony(base);
    if (colors.join(',') === resultColors[resultColors.length - 1]?.join(',')) colors = colorHarmony(palette[(palette.indexOf(base) + 1) % palette.length]);
    resultColors.push(colors);
    if (resultColors.length > 12) resultColors.shift();
    showPalette(colors, 'Палитра на сегодня');
    button.disabled = false;
  }, 1800);
});

document.querySelector('.palette-shades')?.addEventListener('click', () => {
  const color = palette[Math.floor(Math.random() * palette.length)];
  const n = Number.parseInt(color.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
  const tints = [.25, .1, 0, -.12, -.24].map((shift) => {
    const mix = shift >= 0 ? 255 : 0, amount = Math.abs(shift);
    return `#${[r,g,b].map(v => Math.round(v * (1 - amount) + mix * amount).toString(16).padStart(2,'0')).join('')}`;
  });
  showPalette(tints, 'Пять оттенков одного цвета');
});

document.querySelector('.palette-dice')?.addEventListener('click', () => {
  const number = Math.floor(Math.random() * 6) + 1;
  const color = palette[Math.floor(Math.random() * palette.length)];
  showPalette([color], `Кубик показал ${number} · цвет ${color.toUpperCase()}`);
});

updateWheel();

let secondsRemaining = 15 * 60;
let timerInterval = null;
const timerDisplay = document.querySelector('.timer-display');
const timerStatus = document.querySelector('.timer-status');
function paintTimer() {
  if (timerDisplay) timerDisplay.textContent = `${String(Math.floor(secondsRemaining / 60)).padStart(2,'0')}:${String(secondsRemaining % 60).padStart(2,'0')}`;
}
document.querySelector('.timer-start')?.addEventListener('click', (event) => {
  if (timerInterval) {
    clearInterval(timerInterval); timerInterval = null;
    event.currentTarget.textContent = 'Продолжить';
    timerStatus.textContent = 'Пауза. Можно продолжить, когда будешь готова.';
    return;
  }
  event.currentTarget.textContent = 'Пауза';
  timerStatus.textContent = 'Хорошего тихого часа 🌿';
  timerInterval = setInterval(() => {
    secondsRemaining -= 1;
    paintTimer();
    if (secondsRemaining <= 0) {
      clearInterval(timerInterval); timerInterval = null;
      event.currentTarget.textContent = 'Начать снова';
      timerStatus.textContent = 'Пятнадцать минут для себя — готово!';
    }
  }, 1000);
});
document.querySelector('.timer-reset')?.addEventListener('click', () => {
  clearInterval(timerInterval); timerInterval = null; secondsRemaining = 15 * 60;
  paintTimer();
  const start = document.querySelector('.timer-start');
  if (start) start.textContent = 'Начать';
  if (timerStatus) timerStatus.textContent = 'Таймер сброшен.';
});

const challengeDialog = document.querySelector('.challenge-dialog');
document.querySelectorAll('.challenge-card').forEach((card) => card.addEventListener('click', () => {
  if (!challengeDialog) return;
  challengeDialog.querySelector('h2').textContent = card.querySelector('strong').textContent;
  challengeDialog.querySelector('p').textContent = card.querySelector('small').textContent;
  challengeDialog.showModal();
}));
challengeDialog?.querySelector('.challenge-dialog-close').addEventListener('click', () => challengeDialog.close());
challengeDialog?.addEventListener('click', (event) => { if (event.target === challengeDialog) challengeDialog.close(); });
