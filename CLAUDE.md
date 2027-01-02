# What makes it go

Notes for Claude sessions working in this repo. Read `README.md` for the layout.

- Public repository. Keep personal details out of code, docs, tests, pictures and commit messages. Pages speak of "your child", with no names or ages of a real child.
- Before pushing: `node tests/mechanism.js`, `node tests/screens.js` (at 390 800, 1180 820, 740 340 and 360 640), `node tools/stamp.js`, `node tests/offline.js`. Look at the screens too, at phone (390 x 800) and tablet (1180 x 820) sizes.
- The reader is a grown-up with one free hand and a small child on the lap. The toy has the whole screen. Over it: one row at the top (what it is, how far inside, More, the lock), the words to say, and one row at the bottom (Play and the things to try). Only buttons about the toy in view go there. Everything to read goes in About, choosing goes in the shelf, settings go in More. Toy room uses the same names and places for the same things: keep the two alike.
- Colour rule everywhere: red makes the push, yellow passes it along, the wheels roll. Springs are blue.
- Touch the thing itself. Anything that turns, slides or bends is worked directly with a finger, both ways, with no mode to switch on. A white arrow shows where to begin.
- The engine and the drive belong to the bottom of a car. Swapped tops are only for the outside, at the first stage. Never show the inside under a top from another car.
- In `js/stand.js`: squashed is red, stretched is blue, and the strength of the colour comes from the real sums. How far things bend is drawn larger than life, and the words say so.
- In `js/energy.js`: orange is warm, blue is cool, bright dots are electricity. Each machine is worked out from simple physics and checked in `tests/mechanism.js`; whatever is simplified is said in its words.
- Keep the mechanics true. If a ratio, layout or motion changes, change the check in `tests/mechanism.js` with it, and say in the words what is simplified.
- At the first stage nothing moves until it is touched, and it stops by itself. No rewards, scores, music or adverts.
- Play never starts by itself and always stops by itself. While it is on, a tap on the picture must not interrupt it. A hand working something makes it wait, and it carries on afterwards. The words must not change the size of the picture, or the picture jumps while someone is pointing at it.
- Plain, direct words in Canadian spelling. No em dashes.
- Sound: `js/sound.js` is the same file in both apps, so change it in both. `js/engine.js` and `tests/bench.js` are shared too. Keep knocks short and low, and the sound of wheels broad: narrow filters and high notes that ring are heard as tinkling. The engine leads, the wheels sit well under it. Scripts that record the sound must wait for `Sound.ready` first. `js/hear.js` belongs to this app. Every sound belongs to something that can be seen moving. A phone plays almost nothing below 400 Hz, so the character of a sound has to sit above that. Run `node tests/sound.js` after changing either.
- Credit every picture, sound and library in `CREDITS.md`. A picture or sound in `media/` must also be listed in `HAVE` in `js/real.js`.

## Installed app rules (shared address)

This app shares its address with other apps, so browser storage and install records are shared.

- The manifest `id` stays `/what-makes-it-go/`. `scope` and `start_url` stay in this folder, with no `#fragment`. Changing any of them makes Chrome treat it as a new app.
- localStorage keys start with `whatgoes:`, caches with `whatgoes-`.
- The service worker deletes only caches with its own prefix, and never calls the global `caches.match()`.
- Never serve `manifest.webmanifest` from a cache.
- `js/fresh.js` stays the first script on the page. It may restart the app for a new version only while nobody has touched the screen, and never while it is handed over.
- Never suggest clearing site data for the whole address: it resets every other app's saved progress.

## GitHub Actions

There are no workflows. GitHub Pages serves the `main` branch as it is. Batch changes into one push.
