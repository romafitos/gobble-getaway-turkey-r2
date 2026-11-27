// The heads-up display: score, stage and route progress, feathers, farmer distance, dash, banners.
import { STAGES, ROUTE_END } from '../world/levelPlan.js';

const $ = (id) => document.getElementById(id);
const FEATHER_SVG = (on) => `<svg viewBox="0 0 22 34" aria-hidden="true"><path d="M11 1 C20 8 19 22 11 30 C3 22 2 8 11 1Z" fill="${on ? '#e9a04a' : 'rgba(255,255,255,0.18)'}" stroke="${on ? '#5a2a10' : 'rgba(255,255,255,0.3)'}" stroke-width="1.5"/><path d="M11 6 L11 33" stroke="${on ? '#5a2a10' : 'rgba(255,255,255,0.3)'}" stroke-width="1.5"/><path d="M11 1 C14 4 15 7 11 9 C7 7 8 4 11 1Z" fill="${on ? '#f6e2c2' : 'none'}"/></svg>`;

export function createHud() {
  let bannerT = 0;
  let lastLives = -1;
  const el = { hud: $('hud'), low: $('hud-low'), banner: $('banner') };
  return {
    show(on) { el.hud.classList.toggle('hidden', !on); el.low.classList.toggle('hidden', !on); },
    update(run, score, dt) {
      const t = run.turkey;
      const st = STAGES[run.stage];
      $('hud-score').textContent = score.toLocaleString('en-US');
      $('hud-stage').textContent = `STAGE ${run.stage + 1}/3 · ${st.name}`;
      const left = Math.max(0, Math.ceil(st.end - t.x));
      $('hud-dist').textContent = `${left} m to ${st.exit}`;
      const pct = (x) => `${Math.max(0, Math.min(100, (x / ROUTE_END) * 100)).toFixed(1)}%`;
      $('hud-fill').style.width = pct(t.x);
      $('hud-turkey').style.left = pct(t.x);
      $('hud-farmer').style.left = pct(run.farmer.x);
      if (t.lives !== lastLives) { lastLives = t.lives; $('hud-lives').innerHTML = [0, 1, 2, 3].slice(0, Math.max(3, t.lives)).map((i) => FEATHER_SVG(i < t.lives)).join(''); }
      const gap = Math.max(0, t.x - run.farmer.x);
      $('hud-gap').textContent = `${gap.toFixed(1)} m`;
      $('hud-gapbar').style.width = `${Math.min(100, (gap / 20) * 100).toFixed(0)}%`;
      el.low.classList.toggle('danger', gap < 4);
      $('hud-stam').style.width = `${(t.stamina * 100).toFixed(0)}%`;
      if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) el.banner.classList.remove('show'); }
    },
    banner(text, tone = '', time = 1.1) {
      el.banner.textContent = text;
      el.banner.className = `show ${tone}`;
      bannerT = time;
    },
    clearBanner() { el.banner.className = ''; bannerT = 0; },
  };
}
