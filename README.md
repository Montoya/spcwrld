# Space World ’96

An independent, first-person reconstruction of Nintendo’s eighth Shoshinkai Software Exhibition at Makuhari Messe, Chiba, Japan, November 22–24, 1996. Built with Three.js and Vite. The show floor is intentionally empty of people.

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

The manual deploy command requires the GitHub CLI (`gh`) and `gh auth login`. Commit and push the workflow and project files to `main` first. It rebuilds the pushed code on GitHub; local uncommitted or unpushed changes are not included. You can also trigger the workflow from the repository's Actions tab.

The production site is https://spaceworld.homerow.club/. In **Settings → Pages**, keep **Custom domain** set to `spaceworld.homerow.club` and enable **Enforce HTTPS**. The DNS CNAME for `spaceworld` points to `montoya.github.io` (without a repository path).

The build uses `/` as its asset base because the site is served at the custom domain's root. The Actions workflow deploys using the repository's Pages domain setting and reports the resulting URL automatically. A repository `CNAME` file is not required for Actions deployments.

## Visit

- Click the hall to capture your mouse. Move with WASD and hold Shift to walk faster. Press Escape to release. If pointer lock is unavailable, drag to look. Up and down move, left and right turn.
- On a phone, steer with the translucent stick on the left while swiping to look with your other thumb.
- Face a nearby exhibit and press E or tap its prompt. M opens the map. Select any of the 27 numbered booths or a zone. The map keeps north on the right to match the guidebook.
- V toggles ambient and nearby CRT sound. H opens the guide and research links. F requests full screen where supported.
- Start in the Nintendo 64 aisle. Walk straight to the giant controller. The photo cube accepts a local picture, keeps it in memory and clears it on reload. It does not upload the file or request camera access.
- Try the video wall via **Floor map → Video previews**. For a longer screening, use **Floor map → Event theater**, select **Take a seat**, then choose a row and program. **Stand up** returns you to your previous position. The panel reading works without a video host.

## Media and scope

The browser streams public media from Internet Archive and loads YouTube embeds only when selected. Hosts can receive network information and can change or restrict availability. The hall geometry, fonts, notes, synthesized hall sounds and illustrated screens are local. Original game software is not included.

The labelled video stations use native HTML video projected with Three.js CSS3DRenderer. A depth-tested opening in the WebGL layer exposes each video. This lets the browser play the original host’s stream without copying video pixels into a canvas. Two VHS playheads serve the closest distinct chapters. Three short clips are available at the video wall. Distant and unavailable displays retain illustrated previews. The nearest playing screen fades with distance on browsers that allow media volume changes. Some mobile browsers leave volume to the device, so muting at the edge of the listening area is the fallback.

The [research notes](RESEARCH.md) describe the sources, chapter indexing and limits of the model. This is a historical interpretation with no affiliation to Nintendo. The repository license covers original project code. External material and trademarks belong to their respective holders.

## Verification

```sh
npm test
npm run build
```

The Node suite builds the collision model, checks every destination and walks the floor on a half-unit grid. With the development server running and Google Chrome installed, run the browser checks in another terminal.

```sh
npm run smoke
MEDIA=1 npm run smoke
```

The default browser test blocks remote requests. The second enables live media, checks a chapter seek and confirms that nearby sound mutes out of range. Set `BASE_URL` to test another server or `CHROME_CHANNEL` to select a Playwright Chrome channel.
