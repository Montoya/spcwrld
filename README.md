# Space World ’96

**[Walk the show floor](https://spaceworld.homerow.club/)** · [Find a game](https://spaceworld.homerow.club/#games) · [Read the research](RESEARCH.md)

Space World ’96 is a first-person, browser-based reconstruction of Nintendo’s exhibition at Makuhari Messe in Chiba, Japan, on November 22–24, 1996. It brings a moment in video game history back into view for people who never got to go.

[![Opening view down the Nintendo 64 aisle, with rows of CRTs facing a giant suspended controller and the 64DD display](public/space-world-96.jpg)](https://spaceworld.homerow.club/)

Walk between **27 publisher booths** and look at **79 games** across Nintendo 64, Super Famicom and Game Boy. Move close to a CRT to hear it, open the exhibit notes to see the evidence, or take a seat in the theater to watch contemporary reports. The hall is deliberately free of simulated visitors. All game screens show recordings or still images. No game software runs here.

## Where to start

- Visit [Mother 3](https://spaceworld.homerow.club/#game/mother-3) to see the band and flying snake from Japanese television alongside four promo shots in a single slow-motion loop. In [Zelda 64](https://spaceworld.homerow.club/#game/zelda-64), watch the chest in the final second. The scene never made it into *Ocarina of Time*.
- Look up at the [Mario Kart tournament](https://spaceworld.homerow.club/#tournament) and compare the overhead signs with the opening of [64 Mario Stadium](https://archive.org/details/64-19961128?start=76).
- At [SETA’s golf station](https://spaceworld.homerow.club/#seta-golf), compare the abbreviated name with the catalogue and the final Japanese release. At [Kirby’s Air Ride](https://spaceworld.homerow.club/#game/kirbys-air-ride), follow the story of a project that never shipped on the N64.

## Languages

The welcome screen and the visitor guide (H) have a language menu. Automatic follows the browser’s language preferences in order, falling back to English. A manual selection stays in this browser. Switch back to Automatic to follow browser settings again. The original signs, scans and recordings remain in their source languages.

The 17 translation catalogs in [src/locales](src/locales) ship with the site. The browser loads the selected language without a translation service or model. Codex translated the exhibit text from English. Native-speaker review is welcome, especially for historical names and technical terms.

Each file maps English text to plain text in one language. Keep the keys in sync when changing visitor-facing copy. Use a single space between words in a key and omit the external-link arrow. [language.js](src/language.js) handles variable counts, dates and recording offsets. Game identifiers and URLs stay in English.

Run `npm test` to check language selection, matching keys and coverage of the welcome and exhibit data. With the development server running, `npm run smoke -- --languages` checks switching, persistence and a visit to the Macross booth in Chrome.

## How it was made

The project grew out of a question about what visitors could actually see and try in November 1996. The reconstruction was built with OpenAI Codex, Three.js and Vite. Each pass compared a walk through the model against contemporary sources, then used those differences to revise the layout, objects and stories.

**Mapping the hall.** The starting point was the [foldout map in the 1996 visitor guide](https://archive.org/details/nintendo-64-96-images/page/n7/mode/1up). Its zones, numbered stands and aisles were translated into coordinates for a walkable Three.js scene. The guide puts north on the right, and so does the in-app map.

**Reconstructing the booths.** [Nintendo’s photo tour](https://web.archive.org/web/19961222150158/http://www.nintendo.com/newsroom/features/show/pics.html), Japanese television, magazine reports in several languages and firsthand accounts supplied details the plan left out. For instance, [Compile’s newsletter](https://archive.org/details/compile-club-1997-02-vol-63-game-magazine-scan-jp/page/n11/mode/1up) shows two high monitors and sloping desks to the right of the prizewinners. The model mirrors that pair on the left. The photo and the estimate are both explained at the booth.

**Modeling the objects.** JavaScript builds the [hall](src/world.js), [publisher stands](src/stands.js), [display walls](src/publisher-walls.js), hardware, stools, plants, trusses and [theater](src/theater.js) from geometry. Where a printed mark was blurry or photographed at an angle, some signs were redrawn with ImageGen using period references. Open **Compare AI redraw** in the gallery to see a reconstruction beside its source. The original records remain separate. Game imagery on the CRTs comes from source material.

**Putting the games back on screen.** Each [monitor assignment](src/displays.js) points to a [timed film excerpt](src/reels.json) or [sequence of published pictures](src/paper.js). Local clips and sampled frames let several screens move at once. Mobile devices buffer a smaller movie and decode one at a time. Nearby audio fades with distance. The crowd is a [later trade-show recording](https://freesound.org/people/gchase/sounds/144045/).

**Documenting the gaps.** This is an interpretation of three days of activity. The surviving material does not settle every dimension, seat, sign position or screen assignment. Some displays use identified retail captures when show footage is missing. An announced game may never have reached the floor. Filter the [game index](https://spaceworld.homerow.club/#games) by exhibit format. Open **In 1996** at a station to see the evidence for hands-on play, a planned demo, a video showing or an uncertain display. The [release notes](src/releases.js) trace each game’s final name, release regions or cancellation.

[Games and release records](GAMES.md) · [Publisher signs](LOGOS.md) · [Artwork references and prompts](REDRAWS.md) · [Catalogue cross-check](RESEARCH.md#catalogue-cross-check) · [Sources and methods](RESEARCH.md)

## Copyright and license

The [MIT License](LICENSE) covers the project’s original software and accompanying software documentation to the extent the contributors own those rights. **Third-party materials are excluded from that grant.** Copyright in game imagery, artwork, video, music, photographs, scans and other third-party material remains with the respective rights holders. This includes material visible in the models, adapted signs, screenshots and built site. Trademarks and logos belong to their respective owners. No trademark rights are granted.

This independent educational project is unaffiliated with Nintendo and the other exhibitors. No sponsorship or endorsement is implied. Historical materials are presented for research, commentary and education in reliance on applicable permissions and copyright exceptions, including U.S. fair use where applicable. [Fair use is assessed case by case](https://www.copyright.gov/fair-use/). Anyone reusing third-party material needs an independent legal basis for doing so. Separate licenses, public-domain dedications and statutory rights remain in effect. See the [complete rights notice](NOTICE.txt).

## Visiting the show

| Action | Desktop | Phone or tablet |
| --- | --- | --- |
| Move and look | Click to capture the mouse, use WASD to walk and Shift to move faster. Escape releases the mouse. Arrow keys and drag fallback are available. | Steer with the left stick and swipe to look. |
| Inspect a display | Face it and press E. Use the arrows to browse, then click a source to enlarge it. | Tap the prompt and swipe through the gallery. |
| Jump to a booth or game | Press M and choose a location or **Games**. | Tap the map and pick a booth or search for a title. |
| Watch a program | Approach a seat, choose a row and start a program. | Tap a program to start in row A. |
| Sound, help and interface | V toggles sound, H opens the guide, F requests full screen and I hides the interface. | Use the toolbar. Tap to restore the interface. |

**Gamepad** — Press a button to wake the controller. Move with the left stick and look with the right stick. Button 0 (A / ×) starts the visit, inspects a display or confirms a screening. Button 1 (B / ○) backs out. A single stick controls movement only. The D-pad is ignored.

Sound is enabled by default. A browser may wait for your first interaction. The closest screen you face plays its own soundtrack, including commentary on the broadcast excerpts. Playback levels are matched across the hall so voices stay at a similar volume when you move between screens. Open **Visitor guide → Hall sound** to turn off sound for narrated clips. This mutes their entire recorded mix for the visit. Other CRTs, the crowd, the gallery and the theater are independent.

The [64DD photo cube](https://spaceworld.homerow.club/#64dd) rotates from the start. It shows three photos from *Club Nintendo México*, repeated on opposite faces. Open the exhibit to compare the two 1996 film clips or choose **Try the photo cube**. Your photo stays in this tab until you select **Restore show photos** or reload.

You can explore without contacting a video host. The [theater](https://spaceworld.homerow.club/#theater) can play Internet Archive streams, on-demand YouTube embeds, local excerpts and a reading based on the panel record. External players may receive network information and their availability can change. **Stand up** returns you to your previous position.

## Run locally

Use Node.js 22 and a browser with WebGL 2. From the repository root, with nvm installed, run

```sh
nvm use
npm ci
npm run dev
```

Open the address printed by Vite, normally [localhost](http://127.0.0.1:5173/). To test a phone on a trusted local network, use `npx vite --host 0.0.0.0`. Build with `npm run build` and check it with `npm run preview`. Serve `dist/` over HTTP or HTTPS.

## Deployment and link previews

[GitHub Actions](.github/workflows/deploy.yml) tests and deploys pushes to `main` on GitHub Pages. Set the Pages source to **GitHub Actions**, the custom domain to `spaceworld.homerow.club` and enable HTTPS. Its DNS CNAME points to `montoya.github.io`. The build serves assets from the domain root. With GitHub CLI authenticated, `npm run deploy` dispatches the workflow against the remote `main` branch.

The sharing metadata lives in [index.html](index.html). To update the [1200 × 630 preview](public/space-world-96.jpg) after changing the entrance, run `npm run smoke -- --share` with the local server running. It opens the default view in Chrome, hides the interface, waits for the help message to disappear and saves a JPEG. Forks hosted elsewhere should update the canonical and image URLs.

## Verification

```sh
npm test
npm run build
```

The Node suite builds the floor, checks the game links and media, and walks the map on a half-unit grid. After changing stations or signs, run `node scripts/catalogue.mjs` to refresh [GAMES.md](GAMES.md) and [LOGOS.md](LOGOS.md). With the development server running and Google Chrome installed, run the browser checks in another terminal.

```sh
npm run smoke
npm run smoke -- --gamepad
npm run smoke -- --index
npm run smoke -- --history --all
npm run smoke -- --marks
npm run smoke -- --exhibits
npm run smoke -- --programs
npm run smoke -- --approach
npm run smoke -- --performance --slow --budget
npm run smoke -- --cuts
npm run smoke -- --sound
npm run smoke -- --cube
npm run smoke -- --tour
npm run smoke -- --tour --edges
MEDIA=1 npm run smoke
```

The default run blocks external requests. The index and marks checks exercise desktop and emulated phone layouts. The approach check walks toward a monitor on a slow connection. The performance check starts its own preview server for the latest build in `dist/`. Its emulated phone measurements depend on the host computer. The other checks use the development server. The cuts check examines both versions of each local clip. The sound check decodes the actual audio samples, then tries the hall controls on desktop and an emulated phone. The cube check compares frames before and after a local photo change and plays both 64DD gallery clips. Use `npm run smoke -- --exhibits --online` to check the external players separately.

Add `--online` to the programs command to play and seek through 64 Mario Stadium, or to the exhibits command to inspect live YouTube playback. `MEDIA=1` enables live theater checks. Set `BASE_URL` to test another server or `CHROME_CHANNEL` to select a Playwright Chrome channel.
