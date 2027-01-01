# What makes it go

A co-use app for a grown-up and a young child: three wooden toys (car, steam train, diesel-electric train) that roll, turn to glass, come apart, build up piece by piece and show how they work, in four stages from about 12 months to 5 and up. A fourth section holds twenty small machines. **Play** runs any of them by itself, step by step, with words to say and a part to point at, and Pause holds it still. **Turn it yourself** lets a finger turn the handles, gears and wheels of the small machines.

**Open it:** https://robertwalterj.github.io/what-makes-it-go/ . In Chrome on Android, choose Install from the menu to give it its own icon. After the first visit it works with no connection.

Meant to be used beside a child, with the real toys on the floor. Canadian guidance is no screens under two apart from video chat, so for the youngest it is a script and a prop for the grown-up.

## Files

- `index.html`: layout and styles
- `js/parts.js`: wood, paint, see-through paint, gears, shafts, beads, puffs, and the crank-and-slider maths
- `js/works.js`: engines, gearboxes, axles, springs, brakes, seats
- `js/frames.js`: what holds everything together. Car floor and rails, truck ladder frame, steam plate frames, diesel underframe, suspension, steering, cabins
- `js/machines.js`: the toys. Each is built in layers (`frame`, `run`, `engine` and so on), so it can be taken apart and built up
- `js/big.js`: the enlarged cutaways (petrol cylinder, a pair out of the V6, flat pair, back axle, steam cylinder and valve, generator and motor)
- `js/simple.js` and `js/energy.js`: the twenty small machines (`energy.js` has grip, blocks, heat and electricity), each with its own motion worked out from geometry or simple physics. `grabs` lists what a finger can turn or push in each, once “Turn it yourself” is on
- `js/words.js`: everything the grown-up reads. Edit this to change the script. `WORDS.show` and `WORDS.cut` are the steps of Play for the toys
- `js/real.js`: photographs, recordings, numbers and links for the real machines. `HAVE` lists the files present in `media/`; anything not listed shows as a link
- `js/sound.js`: makes every sound in code. The same file as in Toy room. No music and nothing in the background
- `js/hear.js`: listens to the machines and plays one sound for each thing that can be seen: a bang for each piston that pops, a tick for each tooth that meets
- `js/app.js`: stage, touch, turning things by hand, what the driver does (`ACTS`: steer, brake, change gear, bump), Play (`story`, `playing`, and `SHOW` for the timing of the small machines), camera, views, build-up, panel, hand-over and rest
- `media/`: pictures and recordings. Sources and licences are in `CREDITS.md`
- `tests/mechanism.js`: checks gear ratios, meshing, valve timing, layout, the small machines and stopping behaviour. Run `node tests/mechanism.js`
- `js/install.js`, `sw.js`, `manifest.webmanifest`, `icons/`: installing it and using it offline
- `js/fresh.js`: starts a new version by itself, if nobody has touched the screen
- `tools/stamp.js`: writes the file list and version into `sw.js`. Run `node tools/stamp.js` before each push, or installed copies will not update
- `tests/screens.js`: checks that every button is in reach on each screen. Start a local server (`python3 -m http.server 8812`), then run `node tests/screens.js 390 800`
- `tests/sound.js`: works the machines, catches the sound and measures it. With the same server running: `node tests/sound.js`. Add a folder name to keep each take as a .wav file
- `tests/offline.js`: checks that it installs, opens with no connection and leaves other apps' storage alone. Run `node tests/offline.js`

Two sets of paint make the glass work: `m.N` for the side nearest the viewer and `m.F` for the far side. The app swaps them when the vehicle is turned round.

No build step. Serve the folder and open it. three.js r160 is included under its MIT licence (`js/three.LICENSE.txt`).

The tests need Playwright with Chromium. Pictures, recordings, the font and three.js have their own licences: see `CREDITS.md`.
