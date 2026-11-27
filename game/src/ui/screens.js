// Title, end and pause screens, and the best score kept in this browser.
const $ = (id) => document.getElementById(id);
const BEST_KEY = 'gobble-getaway-best';

export function loadBest() { try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; } }
export function saveBest(v) { try { localStorage.setItem(BEST_KEY, String(v)); } catch { /* private mode */ } }

export function createScreens({ onStart, onAgain }) {
  $('btn-start').addEventListener('click', onStart);
  $('btn-again').addEventListener('click', onAgain);
  const all = ['screen-title', 'screen-end', 'screen-pause'];
  const only = (id) => all.forEach((s) => $(s).classList.toggle('hidden', s !== id));
  return {
    title(best) { only('screen-title'); $('title-best').textContent = best ? `Best escape score: ${best.toLocaleString('en-US')}` : 'Three feathers. One farmer. No gravy.'; },
    hideAll() { only(null); },
    pause(on) { $('screen-pause').classList.toggle('hidden', !on); },
    end(result) {
      only('screen-end');
      const caught = result.outcome === 'caught';
      $('screen-end').classList.toggle('caught', caught);
      $('end-kicker').textContent = caught ? 'FARMER HOLLIS GOT YOU' : 'OUT THE BACK DOOR';
      $('end-title').textContent = caught ? 'CAUGHT!' : 'ESCAPED!';
      $('end-line').textContent = caught
        ? `Trussed in the roasting pan after ${result.distance} m. The oven is preheating — run again?`
        : `You fled ${result.distance} m with ${result.lives} feather${result.lives === 1 ? '' : 's'} left. Tofurkey is on the menu tonight.`;
      $('end-score').textContent = result.score.toLocaleString('en-US');
      $('end-dist').textContent = `${result.distance} m`;
      $('end-corn').textContent = String(result.corn);
      $('end-best').textContent = result.best.toLocaleString('en-US');
    },
  };
}
