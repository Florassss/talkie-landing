const field = document.getElementById('liquid-field');
const brush = field.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let fieldWidth = 0;
let fieldHeight = 0;
let accent;
let frame;
const pointer = {x:0, y:0};
const waveTrigger = document.querySelector('[data-wave-trigger]');
const localWave = {active:false, strength:0, x:0, y:0, radius:0, startedAt:0};
const fringe = ['#e984a9', '#80c9fd'];

function paintField(now = 0) {
  const time = now / 1000;
  brush.clearRect(0, 0, fieldWidth, fieldHeight);
  const spacing = Math.max(5, fieldHeight / 104);
  const foldHeight = Math.min(fieldHeight * .32, 260);
  const drift = Math.sin(time * .29 + .4);
  const points = 110;
  const waveAge = Math.max(0, now - localWave.startedAt) / 1000;
  const waveFront = localWave.radius + (waveAge % 1.65) * 190;
  localWave.strength += ((localWave.active && !reducedMotion.matches ? 1 : 0) - localWave.strength) * .085;

  for (let row = -24; row < fieldHeight / spacing + 24; row++) {
    const base = row * spacing;
    const depth = base / fieldHeight;
    const ribbon = Math.exp(-Math.pow((depth - .64) * 2.2, 2));
    for (const [layer, color] of [...fringe, accent].entries()) {
      brush.strokeStyle = color;
      brush.globalAlpha = (layer === 2 ? .38 : .20) * ribbon;
      brush.lineWidth = layer === 2 ? 1.05 : .9;
      brush.beginPath();
      for (let point = 0; point <= points; point++) {
        const u = point / points;
        const bend = u + pointer.x * .055;
        const trough = Math.exp(-Math.pow((bend - .28 - drift * .065) * 4.8, 2));
        const crest = Math.exp(-Math.pow((bend - .8 + drift * .044) * 5.3, 2));
        const fold = (trough - crest * .78) * Math.sin(depth * 4.5 + time * .30 + .55);
        const smallerWave = Math.sin(bend * 13 - depth * 5 + time * .4) * .16;
        const x = u * fieldWidth;
        const baseY = base + foldHeight * (fold + smallerWave) + pointer.y * 15;
        let ripple = 0;
        if (localWave.strength > .002) {
          const distance = Math.hypot(x - localWave.x, baseY - localWave.y);
          const offset = distance - waveFront;
          const envelope = Math.exp(-Math.pow(offset / 44, 2));
          ripple = 15 * localWave.strength * envelope * Math.cos(offset / 10) * (1 - (waveAge % 1.65) / 1.65);
        }
        const y = baseY + ripple + (layer === 2 ? 0 : (layer === 0 ? -1.3 : 1.3));
        if (point === 0) brush.moveTo(x, y);
        else brush.lineTo(x, y);
      }
      brush.stroke();
    }
  }
  brush.globalAlpha = 1;
  if (!reducedMotion.matches) frame = requestAnimationFrame(paintField);
}

function refreshField() {
  cancelAnimationFrame(frame);
  fieldWidth = window.innerWidth;
  fieldHeight = window.innerHeight;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  field.width = fieldWidth * ratio;
  field.height = fieldHeight * ratio;
  brush.setTransform(ratio, 0, 0, ratio, 0, 0);
  accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-text').trim() || '#dcfc83';
  if (reducedMotion.matches) localWave.strength = 0;
  paintField(reducedMotion.matches ? 0 : performance.now());
}

if (brush) {
  function updateWaveTrigger() {
    const active = waveTrigger.matches(':hover, :focus-visible');
    if (active && !localWave.active) localWave.startedAt = performance.now();
    localWave.active = active;
    if (active) {
      const bounds = waveTrigger.querySelector('.hero-halo').getBoundingClientRect();
      localWave.x = bounds.left + bounds.width / 2;
      localWave.y = bounds.top + bounds.height / 2;
      localWave.radius = bounds.width / 2;
    }
  }
  if (waveTrigger) {
    for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
      waveTrigger.addEventListener(event, updateWaveTrigger);
    }
  }
  window.addEventListener('resize', refreshField);
  reducedMotion.addEventListener('change', refreshField);
  window.addEventListener('pointermove', event => {
    if (reducedMotion.matches) return;
    pointer.x = event.clientX / fieldWidth - .5;
    pointer.y = event.clientY / fieldHeight - .5;
  });
  new MutationObserver(refreshField).observe(document.documentElement, {attributeFilter:['data-theme']});
  refreshField();
}
