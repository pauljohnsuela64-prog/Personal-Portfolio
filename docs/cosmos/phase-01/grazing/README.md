# Phase 01 · Event Horizon — Grazing

These files are byte-for-byte copies of the lab source linked from the approved Phase 01 comparison gallery. Open `grazing.html` to run the portrait-free study. The page selects Grazing through its body class. `angles.js` contains the GLSL source, seeded noise generation, WebGL2 setup, Canvas2D fallback, pointer and scroll behavior, and the standalone frame loop. `angles.css` and `lab.css` supply the layout. `inclined.html` is included to keep the comparison link usable.

The archive lives outside the application entry and public asset tree. `SHA256SUMS` records the verified bytes. The local Git attributes preserve those bytes across checkout line-ending settings. The manifest establishes identity against the approval-linked lab files at archival time.

## Integration plan

- **Phase 03.** Use the archive as a visual and behavioral reference while building the shared rendering and starfield infrastructure. Keep scheduling and motion policy in `src/motion/controller.ts`. Verify renderer lifecycle, deterministic input, adaptive resolution, and static or Canvas2D fallback before adding hero art.
- **Phase 04.** Port Grazing’s shader, seeded texture generation, and framing and motion mappings into a hero renderer. Feed it normalized scene progress, pointer, time, viewport, and quality through the existing renderer interface. Keep the archived source as the comparison baseline and use the app controller for scheduling, motion preferences, native scrolling, and cleanup.
- **Acceptance.** Compare matching desktop and mobile scroll checkpoints against the approved Phase 01 captures. Verify forward and reverse scroll, anchor reloads, pointer input, reduced motion, context loss, and the existing load and frame-time budgets.
