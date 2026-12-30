# Famicom Space World ’95

A separate entry point for the 1995 walkthrough. The existing root entry and deployment continue to serve the 1996 experience. Both years use the same Three.js model builder, culling, hardware, signs, lighting helpers, controls, sound and embedded player.

## Visit

Install the shared dependencies with `npm install` in the repository root if needed. Then start the dedicated 1995 server.

```sh
cd 95
npm run dev
```

Open [the 1995 floor](http://127.0.0.1:5195/95/). Visiting the server root also redirects to the 1995 floor. The server uses port 5195 so it can run alongside the 1996 server. Use a WebGL 2 browser.

Choose a language on the welcome screen and select **Start**. The picker offers the same 18 languages as ’96. **Automatic** follows the browser language. Press **H** to change it during a visit. Both years remember the same preference when served from the same origin. Some exhibit notes remain in English.

For a self-contained local copy, run `npm run standalone` from `95/` and open `dist/visit.html`. The walk, booth previews, two *Super Mario Stadium* playlists, guide, photographs and slide show work offline. Use the HTTP version for YouTube embeds. The standalone guide links out to YouTube for hosted footage.

- Walk with **WASD**, hold **Shift** to walk faster and drag or use the arrow keys to look around. Click empty space to capture the mouse. Press **Esc** to release it.
- Approach a TV and look at it. Only the nearest screen in focus plays a silent MP4. Other nearby sets show the same action at eight frames per second, with different starting points across the row. Faraway screens hold a still. Stations without footage show period illustrations or exhibit cards.
- Press **E** at a station or click its prompt. Each of the 20 games marked **▶** opens with a local clip. Choose **Show still** for the printed image. At [Super Mario 64](http://127.0.0.1:5195/95/#game/mario-64), **Preview** plays Nintendo’s gameplay footage, **Title screen** shows the animated face from the same tape, **TV preview** plays a Japanese TV excerpt and **Floor demo** opens Game Zero’s on-site recording at 10:42. Inspecting a TV opens the corresponding clip. Only the floor recording needs a connection. The guide’s availability labels refer to November 1995.
- Press **M** for the map and catalogue. Choose **Footage** to find games with recordings. Search by title, booth number or company in English or Japanese. Press **Enter** to visit the first match.
- At the [Satellaview counter](http://127.0.0.1:5195/95/#bs), the TV shows a Japanese report of visitors playing *Panel de Pon*. Press **E** to watch the clip up close and read the entry for the scheduled *BS Zelda* broadcast.
- Press **G** for the show guide. The **Film gallery** has nine hosted recordings, two local playlists and the Satellaview report. The guest reports include Violet Berlin at the demonstration rail and the December 16 edition of *Nintendo Manía*, cued to Makuhari. The timestamp links under a film jump to specific shots, including the prototype cartridge, the banners and the controller demonstration. Select **YouTube** under a local screening to open the longer broadcast. You can also browse **Games with footage**, compare period photographs with the exhibition or open the original plan.
- Select **Lecture hall** on the map, then press **E** facing the chairs. Choose a row and a program. Change rows during playback, open the original host if the embed is unavailable, or select **Stand up** to return to the same spot.
- Crowd ambience is on by default. Press **V** to mute or restore it, **I** to hide the interface and **H** for help and the visitor toggle. Touch controls and standard dual-stick gamepads are supported.

Direct links skip the welcome screen and use the same camera positions as the directory. Try [the Nintendo 64 hardware case](http://127.0.0.1:5195/95/#hardware), [the opening address venue](http://127.0.0.1:5195/95/#theater), [the XBAND stand](http://127.0.0.1:5195/95/#xband), [Konami](http://127.0.0.1:5195/95/#booth/34) or [the Pocket Monsters display](http://127.0.0.1:5195/95/#game/pocket-monsters).

## Build and check

Run these from the `95/` folder. The web build writes only to `95/dist/`. When making both editions, build the web directory first, since Vite cleans its output directory.

```sh
npm test
npm run build
npm run standalone
npm run preview
```

The web output is mounted at `/95/`. The preview server uses port 4195. The tests build the scene with canvas drawing stubbed and check collision routes, inspection targets, catalogue coverage, deep links, search, screen selection and seated projection. They do not exercise a GPU or contact the video hosts.

## Prepare TV footage

Use material recorded at the event or within two months of it. Credit the original recording and date in `footage.js` and describe the evidence in `notes.md`. A clip named for the catalogue ID normally supplies both the TV and its inspection view. The Mario row also uses `mario-64-title` with its own still, sheets and inspection cue.

On macOS with Swift 6 and FFmpeg with libx264, run these commands from the repository root. Set `FFMPEG` to the executable path if needed. The first example takes a silent eight-second excerpt starting at 42 seconds. The second regenerates the desktop and mobile sheets from the existing local videos without re-encoding the movies.

```sh
swift 95/prepare.swift input.mp4 42 8 95/media/game-id
swift 95/prepare.swift --sheets 95/media/*.mp4
```

The player uses the frame count in each JSON file to skip blank tiles. Gallery-only clips ending in `-tv.mp4` need no sheets.

[Reconstruction notes and sources](notes.md) describe the historical evidence, the combined trade-day and public-day experience, and where the model is interpretive. See the [project notice](../NOTICE.txt) for third-party rights and license scope.
