import { brushes, player, surface } from './stage.js';

export const clamp = n => Math.max(0, Math.min(1, n));
export const smooth = n => n * n * (3 - 2 * n);
const between = (value, start, end) => smooth(clamp((value - start) / (end - start)));
const { sin, cos, PI, round } = Math;
const ink = '#1b1b19', orange = '#ff570e', paper = '#f5f4ed';

// A repeatable field lets every particle retrace its path on reverse scroll.
function noise(x, y) {
  const v = sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

// Sample the actual typeset glyphs at LCD resolution when the layout changes.
// The browser keeps rendering the intact part of the name at full resolution.
export function nameTransfer(hero) {
  const canvas = hero.querySelector('.transfer');
  const c = canvas.getContext('2d');
  const title = hero.querySelector('h1');
  const sprite = title.querySelector('.sprite');
  const lines = [...title.querySelectorAll('.name-line > span')];
  for (const line of lines) {
    const baseline = document.createElement('span');
    baseline.style.display = 'inline-block';
    line.append(baseline);
  }
  const colours = [ink, orange, '#fff2bd'];
  const batches = colours.map(() => []);
  let particles = [], size, vertical, width, height, last = -1, layout;

  function measure() {
    const rect = title.getBoundingClientRect();
    const area = hero.getBoundingClientRect();
    const left = rect.left - area.left, top = rect.top - area.top;
    const style = getComputedStyle(title);
    vertical = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)').matches;
    // A viewport resize can leave both the glyphs and the stable hero
    // untouched. Avoid a canvas readback and texture allocation in that case.
    const key = [left, top, rect.width, rect.height, area.width, area.height,
      style.fontSize, document.fonts.status, vertical].join('/');
    if (key === layout) return;
    layout = key;
    size = Math.max(vertical ? 5 : 4, round(parseFloat(style.fontSize) / 17));
    const mask = surface(Math.ceil(rect.width / size), Math.ceil(rect.height / size));
    const pen = mask.getContext('2d');
    pen.scale(1 / size, 1 / size);
    pen.font = style.fontSize + ' ' + style.fontFamily;
    for (const line of lines) {
      const baseline = line.lastElementChild.offsetTop;
      for (const glyph of line.querySelectorAll('i')) {
        pen.fillText(glyph.textContent.toUpperCase(), glyph.offsetLeft, baseline);
      }
    }
    const pixels = pen.getImageData(0, 0, mask.width, mask.height).data;
    particles = [];
    for (let y = 0; y < mask.height; y++) {
      for (let x = 0; x < mask.width; x++) {
        if (pixels[(y * mask.width + x) * 4 + 3] < 100) continue;
        const seed = noise(x, y), spread = noise(y + 81, x) - .5;
        particles.push({
          x: left + x * size, y: top + y * size,
          start: .45 * (1 - (vertical ? y * size / rect.height : x * size / rect.width)),
          rate: 1 / (.32 + seed * .23), shrink: .4 + seed * .6,
          turn: seed < .5 ? 0 : PI, colourAt: .18 + seed * .48,
          spread: spread * .22, bend: (noise(x + 13, y) - .5) * .12,
        });
      }
    }
    width = area.width;
    height = area.height;
    const scale = Math.min(vertical ? .75 : 1, 1280 / width, 960 / height);
    canvas.width = round(width * scale);
    canvas.height = round(height * scale);
    c.scale(scale, scale);
    last = -1;
  }

  function draw(phase, targetX, targetY) {
    const progress = clamp((phase - (vertical ? .045 : 0)) / .49);
    if (last === progress) return;
    last = progress;
    const cut = clamp(progress / .45);
    title.style.clipPath = !cut ? '' : vertical
      ? 'inset(0 0 ' + cut * 100 + '% 0)' : 'inset(0 ' + cut * 100 + '% 0 0)';
    sprite.style.opacity = 1 - between(progress, 0, .13);
    canvas.hidden = !progress || progress === 1;
    if (canvas.hidden) return;
    c.clearRect(0, 0, width, height);
    const across = Math.min(width, height * 1.65);
    for (const batch of batches) batch.length = 0;
    for (const p of particles) {
      const u = (progress - p.start) * p.rate;
      if (u < 0 || u >= 1) continue;
      const travel = u * u, arc = sin(PI * u);
      const spread = arc * (p.spread + .11 * sin(6 * u + p.turn));
      const x = p.x + (targetX - p.x) * travel + across * (vertical ? spread : arc * p.bend);
      const y = p.y + (targetY - p.y) * travel + height * (vertical ? arc * p.bend : spread);
      const side = Math.max(1, round(size * (1 - u * p.shrink)));
      batches[u < p.colourAt ? 0 : u < .81 ? 1 : 2].push(round(x), round(y), side);
    }
    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      c.fillStyle = colours[i];
      for (let j = 0; j < batch.length; j += 3) {
        c.fillRect(batch[j], batch[j + 1], batch[j + 2], batch[j + 2]);
      }
    }
  }
  return { measure, draw };
}

// A short, interruptible two-sided shutter hides large programmatic skips.
// Commit the scroll exactly once, while all strips cover the screen.
export function fastTravel(element) {
  const label = element.querySelector('.warp-label');
  const pen = label.querySelector('canvas').getContext('2d');
  const strips = Array.from({ length: 15 }, (_, i) => {
    const strip = document.createElement('i');
    element.firstElementChild.append(strip);
    return { strip, delay: Math.abs(i - 7) * .012 };
  });
  let trip;
  function cancel() {
    trip = null;
    element.hidden = true;
  }
  function start(name, direction, commit) {
    trip = { direction, commit, start: performance.now() };
    label.lastElementChild.textContent = name;
    element.hidden = false;
  }
  function draw(t) {
    if (!trip) return;
    const { direction, start, commit } = trip;
    const p = clamp((t - start) / 780);
    if (p >= .45 && commit) {
      trip.commit = null;
      commit();
    }
    if (p === 1) return cancel();
    for (const { strip, delay } of strips) {
      const x = between(p, delay, .31 + delay) + between(p, .6 + delay, .91 + delay) - 1;
      strip.style.transform = 'translate3d(' + x * direction * 102 + '%,0,0)';
    }
    const run = between(p, .17, .83);
    label.style.opacity = between(p, .23, .39) - between(p, .61, .77);
    label.style.transform = 'translateX(' + (run - .5) * direction * 30 + 'px)';
    pen.clearRect(0, 0, 160, 41);
    const x = direction > 0 ? run : 1 - run;
    const { r } = brushes(pen);
    for (let i = 0; i < 7; i++) r(9 + 23 * i, 39, 14, 2, ink);
    player(pen, 11 + 138 * x, 37, run * 19, direction, 8 * sin(run * PI));
    return true;
  }
  return { start, draw, cancel };
}

// Develop the photo from its small LCD counterpart in staggered pixel columns.
export function developPrint(canvas, photo) {
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  const { r } = brushes(c);
  let last = -1;
  return progress => {
    if (last === progress || !photo.naturalWidth) return;
    last = progress;
    c.clearRect(0, 0, 128, 128);
    if (progress === 1) return;
    r(0, 0, 128, 128, orange);
    c.drawImage(photo, 0, 0, 128, 128);
    for (let x = 0; x < 128; x += 4) {
      const y = round(130 + 27 * noise(x, 1) - progress * 186 + sin(x / 17) * 5);
      c.clearRect(x, y, 4, 160);
      if (y < 128) {
        r(x, y - 1, 4, 1, '#fff2bd');
        r(x + 1, y + 2 + 12 * noise(4, x), 2, 2, paper);
      }
    }
  };
}

// Break the last landscape into a band of falling pixels above the keyboard.
export function drawSeam(canvas, progress, palette) {
  const c = canvas.getContext('2d');
  const { r } = brushes(c);
  const w = canvas.width;
  c.clearRect(0, 0, w, 48);
  r(0, 0, w, 3, '#10152a');
  for (let x = 0; x < w; x += 4) {
    const n = noise(x, 2);
    const y = 4 + round((n * 7 + 4 * sin(x * .06 + progress * 10) + 4) * (1 - progress));
    r(x, 2, 4, y, '#10152a');
    if (n > .43) r(x, y, 4, 3, palette[n > .7 ? 6 : 4]);
    if (n > .66) {
      const side = 3 - 2 * progress;
      r(x, y + 6 + progress * noise(1, x) * 26, side, side, n > .84 ? orange : ink);
    }
  }
}
