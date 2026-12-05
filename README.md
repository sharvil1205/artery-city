# Artery City

**Your heart is a city. Hypercholesterolemia is the enemy that jams its roads.**

![Artery City gameplay](docs/screenshot-play.png)

Heart disease is the world's leading cause of death, and high cholesterol usually has no symptoms. Artery City turns that silent problem into a game: the map is a beating, heart-shaped city of arteries and veins. Fatty LDL "cars" park in the arteries and jam traffic, while the villain Hypercholesterolemia launches plaque attacks. Clear the jams, cancel cravings, eat your way around the world, call your insurance helpline, and finish each mission with a real heart-awareness fact and a check-up of your own numbers.

## Run it
- **Codespaces:** Code, then Codespaces, then Create codespace. The game opens automatically on port 5173.
- **Locally:** `npm run dev`, then open http://localhost:5173. Or just open `index.html` in a browser.

## The nine words (seven originals plus two hijacked)
| Word | In the game |
|---|---|
| Hypercholesterolemia | The villain: it taunts you, telegraphs plaque attacks, and loses strength as you complete the mission. Real cholesterol numbers set its starting strength; LDL of 190 or more flags possible familial hypercholesterolemia |
| Congestion | Plaque narrows arteries, traffic visibly bunches up, heart rate climbs; 100% means a cardiac event |
| Mission | Four missions; each one the heart grows bigger and gains rings of roads (about 30 roads in mission 1, over 100 in mission 4). Each unlocks a shareable awareness fact |
| Cancel | Craving cards must be cancelled before their timer runs out or LDL floods in |
| Referral | Once per mission: cardiologist (statin), exercise physiologist or dietitian power-ups |
| Insurance | Your plan is your helpline: call it and an ambulance leaves the hospital to clear the worst jams. It also pays the hospital bill, and Gold adds an emergency stent |
| Magnetoresistance | Some plaque is silent, like real high cholesterol. The MR scanner sweeps the heart to reveal it and shows each artery's flow resistance (halving an artery's width raises resistance about 16x) |
| Polyploidy | The villain's plaque doubles its chromosome sets, 2n to 4n to 8n, growing each time, and splits at 8n. Clear it early |
| Cosmopolitanism | World-kitchen cards bring heart-healthy dishes from eight cuisines; eat from three cuisines for a Cosmopolitan diet bonus |

## Awareness, for real
- Cholesterol check-up with guideline ranges (LDL, HDL, total) and practical tips
- Heart attack warning signs and emergency numbers (India: 112, ambulance 108 in most states)
- Four unlockable facts and a "Copy awareness message" button to share

## Controls
Tap or click plaque to send HDL tow trucks. Space cancels a craving, A adds a dish to your plate, R opens a referral, H calls the insurance helpline, M runs an MR scan, E opens workouts (1 run, 2 cycle, 3 swim), P pauses.

Workouts (cardio and exercise) can be done any time on a 22-second cooldown to slow congestion: running dissolves plaque faster, cycling speeds up the tow trucks, swimming lets less LDL in.

## Built to adapt
Every word is a self-contained, data-driven feature (see the content arrays at the top of `game.js`), so a new or hijacked word can be added as one more mechanic without touching the engine.

Educational game, not medical advice.
