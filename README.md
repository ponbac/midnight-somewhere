# Midnight, somewhere

**45 places. 25 midnights. One trip into 2027.**

Follow New Year’s Eve from Kiritimati to Fernando de Noronha. Watch the fireworks over Sydney Harbour, listen for the bell in Seoul, then see seven European cities count down together. Each stop is a miniature 3D scene, rendered in the browser.

![Fireworks over Sydney Harbour, with the bridge, the Opera House and a crowd on the waterfront](public/share.jpg)

## Catch a midnight

Use Node.js 22.12 or newer, npm and a browser with WebGL 2.

```sh
git clone https://github.com/ponbac/midnight-somewhere.git
cd midnight-somewhere
npm ci
npm run dev
```

Open [the live clock](http://127.0.0.1:5199/). The show follows the actual transition from **31 December 2026 to 1 January 2027**. To see the countdown on any other day, open one of these replays while the dev server is running.

| Start ten seconds before midnight | What to watch for |
| --- | --- |
| [Sydney](http://127.0.0.1:5199/?t=2026-12-31T12:59:50Z&city=sydney) | The first fireworks over the Harbour Bridge |
| [Tokyo and Seoul](http://127.0.0.1:5199/?t=2026-12-31T14:59:50Z) | Two bell ceremonies side by side |
| [Central Europe](http://127.0.0.1:5199/?t=2026-12-31T22:59:50Z) | Twelve grapes in Madrid and a jump off the sofa in Copenhagen |

![Stockholm, Madrid, Copenhagen, Paris, Rome, Berlin and Amsterdam welcoming 2027 in split screen](docs/midnights.jpg)

## Take the controls

- **Explore** with the bottom timeline or the left and right arrow keys. Select a panel to follow one place.
- **Replay midnight** starts a fresh countdown for the selected place. **Back to live** or **Esc** returns to the tour.
- **Sound** starts muted. Mix fireworks, cheering, countdown bells, crowd chatter, and wind and waves independently. The browser remembers the mix.
- **F** toggles fullscreen on supported browsers. The show respects the system’s reduced motion setting.

To pick another moment, set `t` to an ISO timestamp with a time zone. Add `city` for a single stop or leave it out for the automatic tour. For example, [pause the event clock over Tokyo](http://127.0.0.1:5199/?t=2026-12-31T15:00:07Z&city=tokyo&speed=0). Set `speed=4` to run the clock four times faster.

## Inside the show

The browser calculates each midnight from its local time zone. A shared event clock drives the camera, crowd and fireworks, so jumping to a moment or waking a sleeping tab puts the show back on cue. Three.js draws the scenes and globe. All fonts, sound effects and maps ship with the app.

| To change… | Start here |
| --- | --- |
| Places, time zones, captions and greetings | [Place list](src/places/meta.js) |
| Landmarks, celebrations and local customs | [Regional scene files](src/places/) |
| The crowd, its gestures and 36 club-inspired shirts | [People](src/people/) and [wardrobe](src/people/wardrobe.js) |
| Shot timing and split screens | [Director](src/director.js), [camera](src/camera.js) and [panels](src/panels.js) |
| The night sky and sound mix | [Fireworks](src/fireworks.js) and [sound](src/sound.js) |

## Build and check

```sh
npm run build
npm run preview
```

Serve the contents of `dist/` at the root of a static site. No backend or API keys are required.

After building, run `npm test` to visit all 45 places, check the cast and club shirts, and load all 25 midnight groups in Chromium. The test starts its own local server and looks for Chromium at `/usr/bin/chromium`. To use another installation, run `CHROMIUM=/path/to/chromium npm test`.

## Credits

[Asset credits](public/CREDITS.txt) list the sound artists, map sources and type designers. The [flag icons](public/flags/LICENSE.txt) and [bundled fonts](public/fonts/) include their license notices. Club shirts have custom lettering and badges.
