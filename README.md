# Space World ’96

An independent, first-person reconstruction of Nintendo’s eighth Shoshinkai Software Exhibition at Makuhari Messe, Chiba, Japan, November 22–24, 1996. Built with Three.js and Vite. The show floor is intentionally empty of people.

[Browse all 68 games](GAMES.md) · [Publisher signs and sources](LOGOS.md) · [Compare the original exhibition catalogue](RESEARCH.md#catalogue-cross-check) · [Sources and reconstruction decisions](RESEARCH.md)

## License and third-party rights

The original project code and accompanying software documentation are available under the [MIT License](LICENSE). **Third-party materials are excluded from this grant.** Copyrights in game artwork, screenshots, footage, photographs, scans, music and other media remain with their respective rights holders. Trademarks and logos belong to their respective owners. This project grants no trademark rights.

See the [license scope and third-party rights notice](NOTICE.txt) before reusing any media, including material in `public/` and the built site. Separate licenses, public-domain dedications and rights under applicable law remain in effect. This independent reconstruction has no affiliation with or endorsement from Nintendo or the other exhibitors.

## Run locally

Use Node.js 22 and a WebGL 2 browser. With nvm installed, from this folder run

```sh
nvm use
npm ci
npm run dev
```

Open the address printed by Vite. To try a phone on a trusted local network, run `npx vite --host 0.0.0.0` and open the printed network URL on the phone. Use `npm run build` for static hosting. Serve the contents of `dist/` over HTTP or HTTPS. Opening the HTML file directly from disk will not work.

## Deploy to GitHub Pages

In the GitHub repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The workflow in `.github/workflows/deploy.yml` installs dependencies, runs tests, builds the site, and publishes `dist/` automatically on every push to `main`. It reads the Node version from `.nvmrc`.

```sh
npm run dev      # Local development server
npm run build    # Build the static site into dist/
npm run preview  # Serve the latest local build
npm run deploy   # Manually trigger Pages deployment of GitHub's main branch
```

The manual deploy command requires the GitHub CLI (`gh`) and `gh auth login`. Commit and push the workflow and project files to `main` first. It builds the version pushed to GitHub. Local changes remain on your machine. You can also trigger the workflow from the repository's Actions tab.

The production site is https://spaceworld.homerow.club/. In **Settings → Pages**, keep **Custom domain** set to `spaceworld.homerow.club` and enable **Enforce HTTPS**. The DNS CNAME for `spaceworld` points to `montoya.github.io` (without a repository path).

The build uses `/` as its asset base because the site is served at the custom domain's root. The Actions workflow deploys using the repository's Pages domain setting and reports the resulting URL automatically. A repository `CNAME` file is not required for Actions deployments.

## Visit

- Click the hall to capture your mouse. Move with WASD and hold Shift to walk faster. Press Escape to release. If pointer lock is unavailable, drag to look. Up and down move, left and right turn.
- On a phone, steer with the translucent stick on the left while swiping to look with your other thumb.
- Face a nearby exhibit and press E or tap its prompt. Open the pictures to zoom, then swipe or use the arrows to compare the sources. At a numbered booth, step back once from the first picture to see the publisher’s sign and its source.
- M opens the map. Select any of the 27 numbered booths or a zone. The map keeps north on the right to match the guidebook.
- Choose **Games** on the map to search by title, alias or publisher. The [local game index](http://127.0.0.1:5173/#games) has 39 Nintendo 64, 15 Super Famicom and 14 Game Boy games. **View 1996 catalogue** opens the original scans. Try [Mother 3](http://127.0.0.1:5173/#game/mother-3), [Zelda 64](http://127.0.0.1:5173/#game/zelda-64), [Rev Limit](http://127.0.0.1:5173/#game/rev-limit) or [Mischief Makers](http://127.0.0.1:5173/#game/trouble-makers).
- Sound starts enabled. A browser may wait for your first interaction. V toggles the crowd and nearby CRT audio. H opens the guide and research links. F requests full screen where supported. I hides the interface. Click or tap to restore it.
- Start in the Nintendo 64 aisle. Walk straight to the giant controller. The photo cube accepts a local picture, keeps it in memory and clears it on reload. It does not upload the file or request camera access.
- At the [four-screen corner](http://127.0.0.1:5173/#preview-corner), compare the two 1996 plans in the gallery. Both show four units on a diagonal. The four previews are a curatorial choice. **Floor map → Video previews** takes you to the longer video row.
- In the [event theater](http://127.0.0.1:5173/#theater), select **Take a seat**. On desktop choose a row and a program. On a phone tap a program to start it in row A. **Stand up** returns you to your previous position. The panel reading works without a video host.

## Media and scope

The hall, fonts, photographs, screens and recorded crowd ambience are local. You can walk the floor without connecting to a video host. No game software runs in the museum.

Of the 250 screen assignments, 202 use video, 45 cycle through published pictures and three show one verified image each. Nearby screens draw on 51 short local recordings. Other sets use independently timed samples or stills. Audio from the closest active recording fades with distance. Each exhibit identifies its footage, including later retail captures.

The browser loads pictures and signs as they come into view. A desktop can decode up to three recordings at once, dropping to two or one under load. Phones, devices with very limited resources and browsers reporting data saver mode use one decoder. They buffer a smaller clip before playback and keep samples running on nearby sets.

The theater can stream the Nintendo tape, Game Catalogue II and the [November 28 episode of 64 Mario Stadium](https://archive.org/details/64-19961128) from Internet Archive. A local excerpt and retry option are available if the stream fails. YouTube players load on request with native controls and same-channel recommendations. The four Super Famicom shop-tape chapters can also be watched from the corresponding stations. If a chapter stalls, use **Local clip** or **1996 stills** below the player. External hosts can receive network information and can change or restrict availability.

The [research notes](RESEARCH.md) describe the sources, chapter indexing and limits of the model. The visitor guide links to the project and dependency licenses bundled with the site.

## Verification

```sh
npm test
npm run build
```

The Node suite builds the floor, checks the game links and media, and walks the map on a half-unit grid. After changing stations or signs, run `node scripts/catalogue.mjs` to refresh [GAMES.md](GAMES.md) and [LOGOS.md](LOGOS.md). With the development server running and Google Chrome installed, run the browser checks in another terminal.

```sh
npm run smoke
npm run smoke -- --index
npm run smoke -- --marks
npm run smoke -- --exhibits
npm run smoke -- --programs
npm run smoke -- --approach
npm run smoke -- --performance --slow --budget
npm run smoke -- --cuts
npm run smoke -- --tour
MEDIA=1 npm run smoke
```

The default run blocks external requests. The index and marks checks exercise desktop and emulated phone layouts. The approach check walks toward a monitor on a slow connection. The performance check starts its own preview server for the latest build in `dist/`. Its emulated phone measurements depend on the host computer. The other checks use the development server. The cuts check examines both versions of each local clip.

Add `--online` to the programs command to play and seek through 64 Mario Stadium, or to the exhibits command to inspect live YouTube playback. `MEDIA=1` enables live theater checks. Set `BASE_URL` to test another server or `CHROME_CHANNEL` to select a Playwright Chrome channel.
