const BAYER8: readonly (readonly number[])[] = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

type Rgb = readonly [number, number, number];
type DitherPresetId = 'hero-mesh' | 'experience-radial' | 'footer-wave' | 'project-hover';

interface DitherPreset {
  readonly colors: readonly Rgb[];
  readonly stops: readonly number[];
  readonly cellPx: number;
  readonly periodSec: number;
  shape(u: number, v: number, phase: number, widthPx: number, heightPx: number): number;
}

function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

const PRESETS: Record<DitherPresetId, DitherPreset> = {
  'hero-mesh': {
    // Midnight Steel & Ice flowing top-down from the top edge, fading into #070708 above hero copy
    colors: ['#070708', '#0D1829', '#1A3454', '#2C5482', '#4778AD', '#96BFE8'].map(hexToRgb),
    stops: [0.0, 0.2, 0.42, 0.64, 0.84, 1.0],
    cellPx: 3.4,
    periodSec: 14,
    shape(u, v, phase, widthPx) {
      const mobile = widthPx <= 600;
      const pts: readonly (readonly [number, number, number])[] = mobile
        ? [
            [0.2, 0.88, -0.5],
            [0.8, 0.86, -0.5],
            [0.5, 0.54, -0.4],
            [0.2 + 0.08 * Math.sin(phase), 0.14 + 0.04 * Math.cos(phase), 0.68],
            [0.84 + 0.06 * Math.cos(phase * 0.8), 0.12 + 0.04 * Math.sin(phase), 1.04],
            [0.62 + 0.07 * Math.sin(phase + 1.4), 0.28 + 0.03 * Math.cos(phase), 0.72],
          ]
        : [
            [0.22, 0.38, -0.58],
            [0.54, 0.44, -0.5],
            [0.86, 0.58, -0.45],
            [0.18 + 0.06 * Math.sin(phase), 0.04 + 0.02 * Math.cos(phase), 0.72],
            [0.54 + 0.08 * Math.cos(phase * 0.8), 0.04 + 0.025 * Math.sin(phase), 1.02],
            [0.86 + 0.06 * Math.sin(phase + 1.4), 0.1 + 0.03 * Math.cos(phase), 0.88],
          ];
      let num = 0;
      let den = 0;
      const sx = mobile ? 0.75 : 0.65;
      const sy = mobile ? 1.65 : 2.55;
      for (const [px, py, val] of pts) {
        const d2 = (u - px) * (u - px) * sx + (v - py) * (v - py) * sy + 0.038;
        const w = 1 / (d2 * d2);
        num += w * val;
        den += w;
      }
      return Math.max(0, Math.min(1, num / den));
    },
  },
  'experience-radial': {
    // Warm Smoked Amber tucked into the top-left corner of Experience (CSS-pixel space so mobile stacking never stretches it)
    colors: ['#070708', '#1C1208', '#3D250E', '#663C13', '#8C5319'].map(hexToRgb),
    stops: [0.0, 0.28, 0.56, 0.8, 1.0],
    cellPx: 3.6,
    periodSec: 15,
    shape(u, v, phase, widthPx, heightPx) {
      const rx = Math.min(widthPx * 0.62, 420);
      const ry = Math.min(widthPx * 0.5, 320);
      const dx = (u * widthPx + rx * 0.08) / rx;
      const dy = (v * heightPx + ry * 0.16) / ry;
      const angle = Math.atan2(dy, dx);
      const wave = 0.04 * Math.sin(angle * 4 + phase) + 0.02 * Math.sin(angle * 7 - phase * 1.4);
      const dist = Math.hypot(dx, dy) + wave;
      return Math.max(0, Math.min(1, 1 - dist));
    },
  },
  'footer-wave': {
    // Dusk Plum & Rust closing horizon strictly below footer copy
    colors: ['#070708', '#3B0B36', '#851A57', '#C43E5B', '#DE764B'].map(hexToRgb),
    stops: [0.0, 0.26, 0.54, 0.8, 1.0],
    cellPx: 2.8,
    periodSec: 12,
    shape(u, v, phase, widthPx) {
      const narrow = widthPx <= 800;
      const base = narrow ? 0.75 : 0.65;
      const amp1 = narrow ? 0.032 : 0.05;
      const amp2 = narrow ? 0.015 : 0.022;
      const crest =
        base +
        amp1 * Math.sin(u * 5.2 - phase + 0.3) +
        amp2 * Math.sin(u * 11.0 + phase * 1.6);
      if (v <= crest) return 0;
      return Math.min(1, (v - crest) / (1 - crest));
    },
  },
  'project-hover': {
    // Deep Forest Emerald corner radial; every stop stays >= 5:1 against #e8e8ea text
    colors: ['#070708', '#082224', '#0C3D3E', '#125B57', '#19756B'].map(hexToRgb),
    stops: [0.0, 0.28, 0.56, 0.8, 1.0],
    cellPx: 2.8,
    periodSec: 12,
    shape(u, v, phase) {
      const dx = u - 1.04;
      const dy = v - 1.08;
      const angle = Math.atan2(dy, dx);
      const wobble = 0.05 * Math.sin(angle * 3 + phase) + 0.025 * Math.cos(angle * 5 - phase * 1.5);
      const dist = Math.hypot(dx * 0.96, dy * 1.08) + wobble;
      return Math.max(0, Math.min(1, 1 - dist / 1.18));
    },
  },
};

interface DitherSurface {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly preset: DitherPreset;
  cols: number;
  rows: number;
  widthPx: number;
  heightPx: number;
  image: ImageData | null;
  active: boolean;
}

function sizeSurface(surface: DitherSurface, host: HTMLElement | null) {
  if (!host) return;
  const rect = host.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  const cols = Math.max(1, Math.ceil(width / surface.preset.cellPx));
  const rows = Math.max(1, Math.ceil(height / surface.preset.cellPx));
  surface.widthPx = width;
  surface.heightPx = height;

  if (cols !== surface.cols || rows !== surface.rows) {
    surface.cols = cols;
    surface.rows = rows;
    surface.canvas.width = cols;
    surface.canvas.height = rows;
    surface.image = surface.ctx.createImageData(cols, rows);
  }
}

function drawSurface(surface: DitherSurface, elapsedSec: number) {
  const { cols, rows, image, preset, ctx, widthPx, heightPx } = surface;
  if (!image) return;

  const data = image.data;
  const { colors, stops, periodSec } = preset;
  const lastIdx = colors.length - 1;
  const phase = (elapsedSec / periodSec) * Math.PI * 2;
  const invCols = 1 / cols;
  const invRows = 1 / rows;

  let offset = 0;
  for (let y = 0; y < rows; y++) {
    const v = (y + 0.5) * invRows;
    const bayerRow = BAYER8[y & 7];
    for (let x = 0; x < cols; x++) {
      const u = (x + 0.5) * invCols;
      const val = preset.shape(u, v, phase, widthPx, heightPx);
      let color = colors[0];
      if (val > 0.0001) {
        if (val >= 0.9999) {
          color = colors[lastIdx];
        } else {
          let seg = 0;
          while (seg < lastIdx - 1 && val >= stops[seg + 1]) seg++;
          const frac = (val - stops[seg]) / (stops[seg + 1] - stops[seg]);
          const threshold = (bayerRow[x & 7] + 0.5) * 0.015625;
          color = frac > threshold ? colors[seg + 1] : colors[seg];
        }
      }
      data[offset++] = color[0];
      data[offset++] = color[1];
      data[offset++] = color[2];
      data[offset++] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
}

const INITIAL_SECONDS = 1.6;
const FRAME_INTERVAL_MS = 45;
const PAUSE_STORAGE_KEY = 'portfolio-dither-paused';

function readPausePreference(): string | null {
  try {
    return localStorage.getItem(PAUSE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writePausePreference(paused: boolean) {
  try {
    localStorage.setItem(PAUSE_STORAGE_KEY, String(paused));
  } catch {
    // Toggle still works for the current session when storage is unavailable.
  }
}

let initialised = false;

export function initialiseDitherSurfaces() {
  if (initialised) return;
  initialised = true;

  const toggles = [...document.querySelectorAll<HTMLButtonElement>('[data-dither-toggle]')];
  const surfaces: DitherSurface[] = [];
  let elapsedSec = INITIAL_SECONDS;
  let lastFrameTs = 0;
  let previousMotionTs: number | null = null;
  let rafId = 0;
  let userPaused = readPausePreference() === 'true';

  function updateToggles() {
    const label = userPaused ? 'Play motion' : 'Pause motion';
    for (const toggle of toggles) {
      toggle.hidden = false;
      toggle.title = label;
      toggle.setAttribute('aria-label', label);
      toggle.setAttribute('aria-pressed', String(userPaused));
    }
  }

  function hasActiveSurface() {
    return !userPaused && !document.hidden && surfaces.some((s) => s.active);
  }

  function renderActive(now: number) {
    if (previousMotionTs !== null) {
      elapsedSec += Math.min(Math.max(now - previousMotionTs, 0), 100) * 0.001;
    }
    previousMotionTs = now;

    for (const surface of surfaces) {
      if (surface.active) drawSurface(surface, elapsedSec);
    }
  }

  function tick(now: number) {
    if (!hasActiveSurface()) {
      rafId = 0;
      previousMotionTs = null;
      return;
    }
    rafId = requestAnimationFrame(tick);
    if (now - lastFrameTs < FRAME_INTERVAL_MS) return;
    lastFrameTs = now;
    renderActive(now);
  }

  function syncLoop() {
    if (hasActiveSurface()) {
      if (!rafId) {
        lastFrameTs = 0;
        previousMotionTs = null;
        rafId = requestAnimationFrame(tick);
      }
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      previousMotionTs = null;
    }
  }

  // 1. Ambient surfaces (About corner radial & Footer closing wave)
  const ambientCanvases = [...document.querySelectorAll<HTMLCanvasElement>('canvas[data-dither]')];
  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const surface = surfaces.find((s) => s.canvas === entry.target);
        if (!surface) continue;
        surface.active = entry.isIntersecting;
        if (surface.active) {
          sizeSurface(surface, surface.canvas.parentElement);
          drawSurface(surface, elapsedSec);
        }
      }
      syncLoop();
    },
    { threshold: 0.01 },
  );

  const resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const surface = surfaces.find((s) => s.canvas.parentElement === entry.target);
      if (!surface) continue;
      sizeSurface(surface, surface.canvas.parentElement);
      drawSurface(surface, elapsedSec);
    }
  });

  for (const canvas of ambientCanvases) {
    const id = canvas.dataset.dither as DitherPresetId | undefined;
    if (!id || !(id in PRESETS)) continue;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) continue;

    const surface: DitherSurface = {
      canvas,
      ctx,
      preset: PRESETS[id],
      cols: 0,
      rows: 0,
      widthPx: 0,
      heightPx: 0,
      image: null,
      active: false,
    };
    surfaces.push(surface);
    sizeSurface(surface, canvas.parentElement);
    drawSurface(surface, elapsedSec);

    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
    visibilityObserver.observe(canvas);
  }

  // 2. Project grid hover/focus reveal (single shared canvas moved into active card)
  const projectGrids = [...document.querySelectorAll<HTMLElement>('[data-dither-project-grid]')];
  for (const grid of projectGrids) {
    const canvas = document.createElement('canvas');
    canvas.className = 'dither-card-bg';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) continue;

    const surface: DitherSurface = {
      canvas,
      ctx,
      preset: PRESETS['project-hover'],
      cols: 0,
      rows: 0,
      widthPx: 0,
      heightPx: 0,
      image: null,
      active: false,
    };
    surfaces.push(surface);

    let activeLink: HTMLAnchorElement | null = null;

    const activateCard = (link: HTMLAnchorElement) => {
      if (activeLink === link && surface.active) return;
      activeLink = link;
      if (canvas.parentElement !== link) {
        link.prepend(canvas);
      }
      sizeSurface(surface, link);
      surface.active = true;
      drawSurface(surface, elapsedSec);
      canvas.dataset.visible = 'true';
      syncLoop();
    };

    const deactivateCard = () => {
      activeLink = null;
      surface.active = false;
      canvas.dataset.visible = 'false';
      syncLoop();
    };

    const links = [...grid.querySelectorAll<HTMLAnchorElement>('a')];
    for (const link of links) {
      link.addEventListener('pointerenter', () => activateCard(link));
      link.addEventListener('focus', () => activateCard(link));
      link.addEventListener('blur', () => {
        if (activeLink === link && !link.matches(':hover')) {
          deactivateCard();
        }
      });
    }

    grid.addEventListener('pointerleave', () => {
      const focused = grid.querySelector<HTMLAnchorElement>('a:focus-visible');
      if (focused) {
        activateCard(focused);
      } else {
        deactivateCard();
      }
    });

    const cardResizeObserver = new ResizeObserver(() => {
      if (activeLink && surface.active) {
        sizeSurface(surface, activeLink);
        drawSurface(surface, elapsedSec);
      }
    });
    cardResizeObserver.observe(grid);
  }

  for (const toggle of toggles) {
    toggle.addEventListener('click', () => {
      userPaused = !userPaused;
      writePausePreference(userPaused);
      updateToggles();
      syncLoop();
    });
  }

  document.addEventListener('visibilitychange', syncLoop);

  if (surfaces.length > 0) updateToggles();
  syncLoop();
}
