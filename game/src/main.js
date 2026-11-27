// Gobble Getaway — boot, the game-state machine (title, run, pause, end) and the frame loop.
import { createStage3d } from './render/stage3d.js';
import { createSceneSync } from './render/sceneSync.js';
import { buildWorld } from './world/worldBuilder.js';
import { createInput } from './core/input.js';
import { sfx } from './core/audio.js';
import { createRun, stepRun, runScore } from './play/runSession.js';
import { createHud } from './ui/hud.js';
import { createScreens, loadBest, saveBest } from './ui/screens.js';
import { STAGES } from './world/levelPlan.js';
import { stageShot } from './shotDirector.js';

const params = new URLSearchParams(location.search);
const SEED = Number(params.get('seed')) || 1127;
const STEP = 1 / 120;

const stage = createStage3d(document.getElementById('stage'));
const input = createInput(window);
const hud = createHud();
const status = document.getElementById('status');
let run = createRun(SEED);
let world = buildWorld(stage.scene, run.plan, SEED);
let sync = createSceneSync(stage, world);
let mode = 'title';
let best = loadBest();
let acc = 0;
let endAt = 0;

const screens = createScreens({ onStart: startRun, onAgain: startRun });

function announce(text) { status.textContent = text; }

function resetWorld() {
  stage.scene.remove(world.root);
  stage.scene.remove(sync.turkey.root, sync.farmer.root);
  run = createRun(SEED);
  world = buildWorld(stage.scene, run.plan, SEED);
  sync = createSceneSync(stage, world);
}

function startRun() {
  sfx.unlock();
  if (mode === 'ended' || run.time > 0) resetWorld();
  mode = 'run';
  screens.hideAll();
  hud.show(true);
  hud.banner('RUN!', 'gold', 0.9);
  sfx.gobble(); sfx.startMusic();
  announce('Run! Farmer Hollis is right behind you.');
}

function finish() {
  const score = runScore(run);
  if (score > best) { best = score; saveBest(best); }
  mode = 'ended'; endAt = performance.now();
  sfx.stopMusic();
  run.outcome === 'escaped' ? sfx.escaped() : sfx.caught();
  hud.show(false); hud.clearBanner();
  sync.ending(run, run.outcome);
  screens.end({ outcome: run.outcome, score, distance: Math.floor(run.turkey.x), corn: run.corn, lives: run.turkey.lives, best });
  announce(run.outcome === 'escaped' ? `Escaped with ${score} points.` : `Caught after ${Math.floor(run.turkey.x)} metres.`);
}

const REACT = {
  jump: () => sfx.jump(), flap: () => sfx.flap(), corn: () => sfx.corn(),
  bonk: () => { sfx.bonk(); stage.kick(0.5); hud.banner('BONK!', '', 0.6); },
  splash: () => { sfx.bonk(); hud.banner('MUD!', '', 0.6); },
  hurt: (e) => { sfx.hurt(); stage.kick(1); hud.banner(e.kind === 'burn' ? 'SINGED!' : e.kind === 'knife' ? 'NICKED!' : 'GRABBED!', 'red', 0.9); announce(`Hit. ${e.lives} feathers left.`); },
  wriggle: () => sfx.gobble(),
  feather: () => { sfx.corn(); hud.banner('+1 FEATHER', 'gold', 0.9); },
  nearmiss: () => hud.banner('CLOSE ONE +50', 'gold', 0.7),
  spotted: () => { sfx.spotted(); hud.banner('SPOTTED!', 'red', 1); announce('Spotted!'); },
  found: () => { sfx.spotted(); hud.banner('FOUND YOU!', 'red', 1); },
  lost: () => { sfx.hide(); hud.banner('HIDDEN', 'green', 1); announce('Hidden. The farmer lost you.'); },
  hide: () => sfx.hide(),
  nocover: () => hud.banner('NO COVER HERE', '', 0.6),
  sneak: () => hud.banner('SNUCK AWAY +150', 'green', 1),
  windup: () => sfx.spotted(),
  knife: () => sfx.knife(),
  stage: (e) => { sfx.stage(); hud.banner(`STAGE ${e.index + 1} · ${STAGES[e.index].name}`, 'gold', 1.4); announce(`Stage ${e.index + 1}: the ${STAGES[e.index].name.toLowerCase()}.`); },
};

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  if (input.took('mute')) sfx.toggleMute();
  if (mode === 'title') {
    sync.title();
    if (input.took('confirm')) startRun();
  } else if (mode === 'run') {
    if (input.took('pause')) { mode = 'paused'; screens.pause(true); sfx.stopMusic(); }
    else {
      acc += dt;
      while (acc >= STEP) {
        acc -= STEP;
        for (const e of stepRun(run, input, STEP)) {
          const fn = REACT[e.type]; if (fn) fn(e);
          if (run.outcome && e.type === 'ovenburn') break;
        }
        if (run.outcome) break;
      }
      sync.frame(run, dt);
      hud.update(run, runScore(run), dt);
      if (run.outcome) finish();
    }
  } else if (mode === 'paused') {
    if (input.took('pause')) { mode = 'run'; screens.pause(false); sfx.startMusic(); }
  } else if (mode === 'ended') {
    if ((input.took('restart') || input.took('confirm')) && now - endAt > 400) startRun();
  }
  input.endFrame();
  stage.render();
  requestAnimationFrame(frame);
}

const shot = params.get('shot');
if (shot) {
  stageShot(shot, { stage, run, world, sync, hud, screens, best: 4862 });
  stage.render();
  requestAnimationFrame(() => { stage.render(); window.__shotReady = true; });
} else {
  screens.title(best);
  requestAnimationFrame(frame);
}
