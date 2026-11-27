# r2 research notes — Gobble Getaway (turkey-run-game-01)

Written in my own words. No code from any repository was copied; these are patterns only.

## 1. Why r1 lost (round 1: #499 of 4,864, judge win rate 0.648)

What the judge actually sees (RULES.txt, "The dossier: what the judge reads"): one contact sheet,
cover fitted in 768x480 on top, three small cells beneath (~256x144 each), plus a short outline.
"The judge sees your game mostly through its screenshots." Criterion 1 is checked *in the screenshots*:
turkey, farmer chasing, oven, carving knife, title, HUD run, caught/escaped end with restart.

r1 against that list, at judge size:

| Judge-view axis | r1 | Measured effect |
|---|---|---|
| Cover content (crit. 1) | Cover = title screen; no farmer, no oven, no knife in the big image | The 768px slot proved nothing of crit. 1 |
| Oven + carving knife visible | Only as tiny top-down icons in a 256px cell | Unreadable at cell size |
| Farmer chasing | Blue dot with a vision cone, top-down | Reads as "a circle", not a farmer |
| Art / originality (crit. 4) | Flat 2D, text labels "HAY", "BUSH", "CORN" on props | Labels signal placeholder art |
| Title farmer | Dark rectangle ("monolith") | Looks broken at thumbnail size |
| Field style | gh search of 100 entrant repos created since opening: descriptions mention 2D/canvas 10x, 3D/three 2x | We were in the crowded style |

Calibration anchor: the critic preferred r1 over the kit starter (house game #2) 5/5 margins in the
first two calls, matching the live order (r1 rated 0.648 vs the house games, starter is a house game).

## 2. Structural weakness of the leading style, and the new axis

The common entry is a 2D canvas side-runner ("Gobble Dash"-type names, flat sprites). The weakness:
at 768x480 a flat sprite scene cannot show *all* criterion-1 actors in one readable frame with depth.
New axis: a lit, studio-style 3D diorama where one cover frame holds the turkey mid-jump over the
oven's flame, the farmer charging with a raised carving knife, a thrown knife in the air, a red
landing ring, and the full HUD. Every criterion-1 noun is in the large slot.

## 3. Techniques studied (GitHub / three.js docs patterns) and how r2 applies them

- **3D / low-poly procedural modelling**: build characters from primitives (icosahedrons, boxes,
  cones) with flat shading; group hierarchy per limb so a run cycle is a sine on each joint.
  Applied in `models/turkey.js`, `models/farmer.js`, `models/props.js` — zero external assets.
- **Studio CGI look**: ACES filmic tone mapping, sRGB output, PCF soft shadows, a key light from
  front-left above, a cool rim light from behind to separate silhouettes, hemisphere fill.
  Applied in `render/stage3d.js`.
- **PBR**: MeshStandardMaterial with per-material roughness/metalness (steel knife metalness 1,
  roughness 0.18; chrome oven trim; glossy tiles), plus a PMREM environment generated from a
  small in-memory studio scene (sky dome + two softbox panels) so metal reflects warm light.
- **Colour grading**: per-stage "mood" recipe (sky gradient, fog colour, key/fill/rim colour and
  exposure) blended per stage: golden-hour farmyard, lantern-warm barn, warm kitchen, dusk woods.
  A CSS vignette + warm overlay on top acts as a cheap final grade.
- **Zoom-in / hero framing**: camera rig that keeps the turkey right of centre and the farmer in
  frame, zooming in as the gap closes (tension = closer camera); shots use a tighter zoom.
- **Fire VFX**: additive soft sprites from a radial-gradient canvas texture, hot core → red tips,
  per-frame scale jitter; orange point light that pulses with the oven cycle; red floor warning
  decal during the wind-up (telegraph before danger).
- **Typography**: one family (Liberation Sans/Arial fallback), tabular numerals for every number,
  letter-spaced small caps labels, heavy display title with stroke + stacked drop shadow.
- **Layout**: HUD in the four corners + one top route bar; nothing over the play centre; end card
  moved to the right third so the tableau stays visible; title copy on the left third, scene right.
- **Data precision**: every HUD number comes from one run state — score = metres + 25/corn +
  bonuses; "m to the barn" = stage end − x; route bar ticks at the real stage boundaries
  (380/1050 = 36.2 %, 720/1050 = 68.6 %); farmer distance shown to 0.1 m.
- **Compliance**: offline (three.js vendored as `vendor/three.module.min.js`, import map to a
  local file), no network, keyboard + mouse, screenshots are real WebGL renders of `?shot=` states.

## 4. Our own skills reused
makefun-bounties loop, makefun_submit_checks (usage rows, repo topic, transcripts), calibrated_duel_critic
(judge-view sheet, both slot orders, calibration first), motion-showcase-pack (hero staging, motion
principles: anticipation → action → follow-through for the farmer's wind-up/lunge).
