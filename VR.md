# Space World ’96 in VR

**Status — Proposal for future consideration. No implementation has started.**

## Visitor experience

A visitor opens [Space World ’96](https://spaceworld.homerow.club/) in a compatible headset browser and selects **Enter VR** beside Start. They stand at the entrance, look up at the suspended Nintendo 64 controller, point down an aisle to teleport, and lean toward a CRT to see and hear the recording. They can inspect exhibit notes or take a seat in the theater while remaining free to look around.

The goal is to convey the scale of the original exhibition using the existing site and 3D hall. Visitors would need no separate app or installation. The desktop and mobile experience would remain available as it is today.

## Technical approach

[WebXR](https://developer.mozilla.org/en-US/docs/Web/API/XRSystem/isSessionSupported) lets a compatible browser start an immersive session. Three.js can use the headset's tracked pose and render a separate view for each eye. The installed Three.js package already includes [VRButton](https://threejs.org/docs/pages/VRButton.html). The basic entry point would look like this.

```js
import { VRButton } from 'three/addons/webxr/VRButton.js'

renderer.xr.enabled = true
document.body.appendChild(VRButton.createButton(renderer))
```

This illustrates session entry only. The welcome screen, camera, movement, controls, and media handling would still need integration.

## Proposed phases

### 1. Test the hall in a headset · ½–1 day

- Check for immersive VR support over HTTPS and offer **Enter VR** on supported browsers. Keep Start available if the visitor declines or entry fails.
- Reuse the renderer and `setAnimationLoop()` in [main.js](src/main.js). Put the camera inside a movable player group so teleportation and turning preserve physical head movement.
- Use floor-relative tracking where available. Check booth scale, sign height, and seated and standing views. Avoid adding the desktop camera's fixed 1.67 m eye height to the headset's tracked height.
- Keep rendering while watching footage so head tracking stays responsive. Restore normal controls and camera settings on exit.
- Measure performance on a physical Quest early, especially in the busiest aisles.

### 2. Explore the exhibition · 1–2 days

| Action | Proposed control |
| --- | --- |
| Look around or lean in | Move naturally |
| Teleport | Point at a valid floor location and confirm |
| Turn | Right thumbstick in 30° increments |
| Inspect an exhibit | Point and pull the trigger |
| Open the guide | Controller button |
| Close a panel | Secondary button |
| Walk continuously | Optional left thumbstick |

Use teleportation and snap turning by default for comfort. Reuse the hall's collision geometry to reject blocked destinations and prevent jumps through walls. Add controller pointing and selection here, with the guide and exhibit panels in phase 3.

**Suggested decision point** — Test a walkthrough on Quest 3 before committing to the full interface. Check comfort, scale, sign readability, and frame rate with nearby CRTs playing. If the hall struggles, investigate performance before expanding the beta.

### 3. Bring exhibits and the theater into VR · 2–4 days

The current HTML dialogs and HUD won't automatically appear in immersive VR. Reuse the existing exhibit content and translations in panels rendered within the scene.

- **Exhibit notes** — Place a readable panel beside the selected console with controller navigation for photographs and historical evidence.
- **Visitor guide** — Offer a handheld map inspired by the 1996 printed guide, available on demand.
- **CRT viewing** — Prioritize the selected recording and its audio. Let visitors lean closer without forcing a fixed camera angle. Use the headset's position in the hall for proximity calculations.
- **Theater** — Teleport to a seat and play footage on the virtual projection screen. Keep playback controls within reach and allow free head movement.

### 4. Tune standalone performance · 2–5 days

The largest unknown is whether a standalone headset can sustain smooth stereo rendering across 79 game displays, detailed geometry, signage, and video playback. Start with the existing logic in [quality.js](src/quality.js), [crt.js](src/crt.js), and [motion.js](src/motion.js).

- Target a sustained 72 FPS or better on Quest 3 at a supported refresh rate. At 72 Hz each frame has about 13.9 ms. Measure dropped frames in dense aisles and during playback.
- Prioritize nearby CRTs and legible signs. Reduce distant animation frequency, texture resolution, and geometry detail as needed.
- Test XR-specific rendering resolution and foveated rendering where supported.
- Verify session entry, exit, re-entry, and ordinary desktop and mobile use.

## Headset priorities

| Target | Proposed coverage |
| --- | --- |
| Meta Quest 3 and 3S | Primary development and testing |
| Meta Quest 2 | Secondary target with reduced graphics |
| PC VR | Secondary testing with compatible WebXR browsers and runtimes |
| Apple Vision Pro | Later investigation of gaze and hand input |

These are proposed targets. Compatibility and performance remain unverified.

## Rough cumulative estimates

| Milestone | Engineering time |
| --- | ---: |
| Headset prototype | ½–1 day |
| Walkthrough beta | 2–3 days |
| Interactive exhibits and theater | 4–7 days |
| Optimized release | 6–12 days |

Estimates assume access to a physical headset. The walkthrough beta would be the first useful milestone for deciding whether to continue. Significant rendering changes or support for additional input systems could extend the schedule. No WebXR-specific licensing or hosting costs are expected, though increased media use could raise bandwidth costs.
