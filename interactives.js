const paletteDefaults = ['#d8897b', '#b79abb', '#a4b69e', '#edca78', '#c9825d', '#668b9b', '#e6a5a4', '#85759c'];
const palette = [...paletteDefaults];
const swatches = document.querySelector('.custom-colors');
const wheel = document.querySelector('.color-wheel');
const result = document.querySelector('.palette-result');
const colorHint = document.querySelector('.color-hint');
const resultColors = [];
let paletteSize = 3;
let paletteMode = 'harmonious';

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
    chip.setAttribute('aria-label', `Убрать оттенок ${color}`);
    chip.title = `${color} · нажми, чтобы убрать оттенок`;
    chip.addEventListener('click', () => {
      if (palette.length <= 5) {
        if (colorHint) colorHint.textContent = 'Оставь хотя бы 5 оттенков, чтобы собрать случайную палитру из пяти цветов.';
        return;
      }
      palette.splice(index, 1);
      if (colorHint) colorHint.textContent = 'Наведи на цвет или выбери его клавишей Tab: появится крестик. Нажми, чтобы убрать.';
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

function randomPalette(count) {
  const colors = [...palette];
  for (let i = colors.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [colors[i], colors[j]] = [colors[j], colors[i]];
  }
  return colors.slice(0, count);
}

document.querySelectorAll('.palette-count').forEach((button) => button.addEventListener('click', () => {
  paletteSize = Number(button.dataset.count);
  document.querySelectorAll('.palette-count').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
}));
document.querySelectorAll('.palette-mode').forEach((button) => button.addEventListener('click', () => {
  paletteMode = button.dataset.mode;
  document.querySelectorAll('.palette-mode').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
}));

document.querySelector('.palette-add')?.addEventListener('click', () => {
  const input = document.querySelector('#custom-color');
  if (input && !palette.includes(input.value) && palette.length < 16) palette.push(input.value);
  updateWheel();
});

let paletteSpinTimeout = null;
function spinPalette() {
  const spinButton = document.querySelector('.palette-spin');
  if (!spinButton) return;
  spinButton.disabled = true;
  wheel?.classList.remove('spinning');
  void wheel?.offsetWidth;
  wheel?.classList.add('spinning');
  paletteSpinTimeout = window.setTimeout(() => {
    const base = palette[Math.floor(Math.random() * palette.length)];
    let colors = paletteMode === 'random' ? randomPalette(paletteSize) : colorHarmony(base).slice(0, paletteSize);
    if (colors.join(',') === resultColors[resultColors.length - 1]?.join(',')) {
      colors = paletteMode === 'random'
        ? randomPalette(paletteSize)
        : colorHarmony(palette[(palette.indexOf(base) + 1) % palette.length]).slice(0, paletteSize);
      if (paletteMode === 'random' && colors.join(',') === resultColors[resultColors.length - 1]?.join(',')) {
        colors = [...colors.slice(1), colors[0]];
      }
    }
    resultColors.push(colors);
    if (resultColors.length > 12) resultColors.shift();
    showPalette(colors, `${paletteMode === 'random' ? 'Случайные' : 'Сочетающиеся'} цвета · ${paletteSize}`);
    spinButton.disabled = false;
    paletteSpinTimeout = null;
  }, 1800);
}
document.querySelector('.palette-spin')?.addEventListener('click', spinPalette);
document.querySelector('.palette-reset')?.addEventListener('click', () => {
  if (paletteSpinTimeout) window.clearTimeout(paletteSpinTimeout);
  paletteSpinTimeout = null;
  document.querySelector('.palette-spin').disabled = false;
  wheel?.classList.remove('spinning');
  resultColors.length = 0;
  result.textContent = 'Палитра сброшена. Нажми «Крутить колесо», когда захочешь выбрать новую.';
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

const diceFace = document.querySelector('.dice-face');
const diceResult = document.querySelector('.dice-result');
const diceColors = [
  { name: 'Красный', hex: '#e53935' },
  { name: 'Оранжевый', hex: '#fb8c00' },
  { name: 'Жёлтый', hex: '#fdd835' },
  { name: 'Зелёный', hex: '#43a047' },
  { name: 'Голубой', hex: '#29b6f6' },
  { name: 'Синий', hex: '#1e5bb8' },
  { name: 'Фиолетовый', hex: '#8e44ad' },
];
let diceInterval = null;
document.querySelector('.dice-roll')?.addEventListener('click', (event) => {
  const button = event.currentTarget;
  if (!diceFace || !diceResult) return;
  button.disabled = true;
  diceFace.classList.add('is-rolling');
  diceResult.textContent = 'Кубик летит…';
  clearInterval(diceInterval);
  diceInterval = window.setInterval(() => { diceFace.textContent = String(Math.floor(Math.random() * 6) + 1); }, 85);
  window.setTimeout(() => {
    clearInterval(diceInterval);
    diceInterval = null;
    const number = Math.floor(Math.random() * 6) + 1;
    const color = diceColors[Math.floor(Math.random() * diceColors.length)];
    diceFace.classList.remove('is-rolling');
    diceFace.textContent = String(number);
    diceFace.setAttribute('aria-label', `Выпало ${number}`);
    diceResult.replaceChildren(document.createTextNode(`Выпало ${number} · предмет №${number}. Цвет: `));
    const swatch = document.createElement('span');
    swatch.className = 'dice-result-color';
    swatch.style.setProperty('--dice-color', color.hex);
    swatch.setAttribute('aria-label', color.name);
    swatch.title = color.name;
    const colorName = document.createElement('span');
    colorName.textContent = color.name;
    diceResult.append(swatch, colorName);
    button.disabled = false;
  }, 1100);
});

updateWheel();

let secondsRemaining = 15 * 60;
let timerInterval = null;
const timerDisplay = document.querySelector('.timer-display');
const timerStatus = document.querySelector('.timer-status');
const timerSoundButton = document.querySelector('.timer-sound');
const fireAudio = document.querySelector('.fire-audio');
let soundEnabled = true;
if (fireAudio) fireAudio.volume = .55;
function stopFireSound() { fireAudio?.pause(); }
async function startFireSound() {
  if (!soundEnabled || !fireAudio) return;
  try {
    await fireAudio.play();
  } catch {
    timerStatus.textContent = 'Не удалось включить звук костра. Проверь громкость устройства.';
  }
}
function paintSoundButton() {
  if (!timerSoundButton) return;
  timerSoundButton.classList.toggle('is-on', soundEnabled);
  timerSoundButton.classList.toggle('is-off', !soundEnabled);
  timerSoundButton.setAttribute('aria-pressed', String(soundEnabled));
  timerSoundButton.setAttribute('aria-label', `${soundEnabled ? 'Выключить' : 'Включить'} звук костра`);
  timerSoundButton.querySelector('span').textContent = `Костёр · ${soundEnabled ? 'включён' : 'выключен'}`;
}
timerSoundButton?.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  paintSoundButton();
  if (soundEnabled && timerInterval) startFireSound();
  else stopFireSound();
});
paintSoundButton();
function paintTimer() {
  if (timerDisplay) timerDisplay.textContent = `${String(Math.floor(secondsRemaining / 60)).padStart(2,'0')}:${String(secondsRemaining % 60).padStart(2,'0')}`;
}
document.querySelector('.timer-start')?.addEventListener('click', (event) => {
  if (timerInterval) {
    clearInterval(timerInterval); timerInterval = null;
    stopFireSound();
    event.currentTarget.textContent = 'Продолжить';
    timerStatus.textContent = 'Пауза. Можно продолжить, когда будешь готова.';
    return;
  }
  startFireSound();
  event.currentTarget.textContent = 'Пауза';
  timerStatus.textContent = 'Хорошего тихого часа 🌿';
  timerInterval = setInterval(() => {
    secondsRemaining -= 1;
    paintTimer();
    if (secondsRemaining <= 0) {
      clearInterval(timerInterval); timerInterval = null;
      stopFireSound();
      event.currentTarget.textContent = 'Начать снова';
      timerStatus.textContent = 'Пятнадцать минут для себя — готово!';
    }
  }, 1000);
});
document.querySelector('.timer-reset')?.addEventListener('click', () => {
  clearInterval(timerInterval); timerInterval = null; secondsRemaining = 15 * 60;
  stopFireSound();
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
