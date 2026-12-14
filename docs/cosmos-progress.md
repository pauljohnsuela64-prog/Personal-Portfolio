# COSMOS · 13 December 2026

## Phase 02 · design system and motion architecture

### CI lint fix

ESLint now excludes only the immutable `docs/cosmos/phase-01/grazing/` archive through a directory-specific ignore. Production lint rules were retained. Lint, production build, 36 unit tests and eight Chrome regression tests passed. All five archived source files matched their recorded SHA-256 checksums, and the archive matched the branch HEAD.

### Mobile LCP follow-up · ready for review

The production build now renders the existing React tree to HTML with Vite and React DOM at build time. The browser hydrates that markup, attaching interactions to the existing content. Development keeps the client entry for an empty root. The server snapshot starts with motion disabled and the browser reads the real system and saved preferences during hydration. The visual CSS asset hash stayed identical. The server bundle stays under node_modules.

The initial document previously contained an empty root. The repeated mobile probe observed the hero paragraph as LCP, heading insertion at 2600–2762 ms, and 1297–1540 ms main-thread tasks just before insertion. Reduced motion still took 2672 ms. The canvas appeared after the LCP candidate and no web fonts loaded. After prerendering the heading appeared at 297–321 ms. The longest observed task in the new probe was 304 ms. The new browser regression check blocks the application script and verifies the heading, introduction and Projects link. It failed before the change and passed afterward.

Matched production preview results supersede the initial measurements below. Three cache-disabled runs per profile, same CPU and network settings. Mobile LCP improved 41% from 2936 to 1724 ms. All three matched mobile runs met 2500 ms. Initial transfer rose from 82.4 to 87.0 KiB. Entry JS is 77.20 kB gzip.

| View | LCP median and range, ms | p95 interval median and range, ms | CLS |
| --- | --- | --- | --- |
| 1440×900 | 284 (196–2540) | 6.3 (6.3–13.6) | 0 |
| 390×844 | 1724 (1644–1884) | 20.4 (16.8–23.2) | 0 |

An independent mobile-first diagnostic recorded 3272, 1732 and 1892 ms with motion enabled. First-run variability remains, including the first desktop sample above. These are local lab measurements. Physical devices, Safari and field metrics remain open. See phase02/phase02-metrics.json, before-lcp.json and after-lcp.json in the evidence directory. Build, lint, privacy, 36 unit tests and 8 Chrome tests including axe passed. Codebase Memory list_projects and index_status both reported Transport closed. Phase 03 awaits owner approval.

Owner approved Event Horizon — Grazing without a portrait. Phase 02 is implemented for review on `feat/cosmos-phase-02`, based on `bf9e9f2`. This decision supersedes the historical recommendations below. The Phase 01 artwork remains in the lab. The current static silhouette and ambient gradient demonstrate the composition and motion policy. Phase 03 starfield work and Phase 04 hero choreography await acceptance.

- `src/styles/index.css` defines void, midnight, indigo, ice, amber and text colors, editorial display and system body type, responsive gutters, gaps, section rhythm, focus and motion-off behavior. Installed font stacks keep the design local. Header and layout retain native section links. Hero uses the profile name, professional title, introduction and existing actions. The portrait preload and visible portrait were removed. Original files and existing social metadata are retained.
- `src/motion/scenes.ts` derives six ordered scenes from navigation. Local progress runs from zero to one between measured anchors. The last quarter supplies a continuous blend value. The renderer receives page progress, current and next scene, signed velocity, elapsed and delta seconds, pointer, viewport, DPR and quality. Reverse scrolling uses the same calculation.
- `src/motion/controller.ts` owns the sole frame scheduler. Input wakes it, motion settles, and hidden pages pause. A resize observer invalidates measurements after filtering or reflow. Frame deltas cap at 50 ms. Eight consecutive intervals over 25 ms lower resolution. Recovery takes 120 intervals below 19 ms. The backing store caps at 1.2 million pixels. Mobile starts at 80% scale.
- `src/motion/renderer.ts` paints the ambient light using WebGL2 after the first paint. Initialization failure or context loss uses a fresh Canvas2D surface. CSS supplies the static layout. The header preference persists locally when storage is available. System reduced motion takes priority. Disabling motion removes the canvas and retains active navigation. Teardown aborts listeners, disconnects observers, cancels queued frames and releases program resources.

### Verification

TypeScript/Vite build, lint, privacy check, 36 unit tests and 8 Chrome browser tests passed. Automated axe checks at 1280 and 375 px passed after correcting the visible and accessible names of the wordmark and motion button. Extra preview checks covered 320, 390, 640 and 1440 px widths, saved motion-off state and forced WebGL context loss. No dependencies added. Codebase Memory MCP returned a closed transport, so source and test inspection supplied the current structural checks.

Local production preview, Chrome, three cache-disabled runs each plus one laptop capture. Desktop DPR 1. Mobile DPR 2, 4× CPU slowdown, 150 ms latency, 1.6 Mb/s download. Values below are medians with ranges. Frame intervals measure requestAnimationFrame callbacks during the scripted input scenario. Raw data and screenshots are in phase02/review.html and phase02/phase02-metrics.json beside the lab.

| View | LCP in ms | p95 interval in ms | CLS | Initial transfer |
| --- | --- | --- | --- | --- |
| 1440×900 | 348 (308–2240) | 13.4 (12.8–14.5) | 0 | 82.4 KiB |
| 390×844 | 2936 (2656–3064) | 20.1 (19.4–20.9) | 0 | 82.4 KiB |

Before prerendering, entry JS was 76.97 kB gzip and mobile LCP exceeded 2.5 s by 436 ms. Deferring context allocation alone did not resolve the miss.

### Owner acceptance

- [ ] Compare the desktop, laptop and phone captures for identity, readable copy and Grazing composition.
- [ ] Check skip link, mobile menu, keyboard focus, section hashes and back navigation at 200% zoom.
- [ ] Confirm project filters, internship and education copy, GitHub contact and private résumé boundaries.
- [ ] Try motion off, reload and system reduced motion. Check touch scrolling and still backgrounds on a phone.
- [ ] Review the updated LCP results and remaining first-run variability before deciding on Phase 03.

## Reopened Phase 01 · portrait-free angles

Open angles.html beside review.html. Grazing (8) and Inclined (9) use original GLSL with distinct projected apertures, opposing tilt and asymmetric illumination. Both omit the portrait. The archived asset matches the original SHA-256. The first pass showed a rear stripe across the shadow and excess light behind the name. Revised occlusion, larger noise-driven eddies, thinner arcs and a wider dark text area addressed these. Deflection fades to zero beyond 2.8 shadow radii. Scroll changes disk opening and tilt while ambient flow continues.

Three local headless Chrome runs per view and size, two-second pointer and scroll sweeps after warmup. Desktop 1440×900 DPR 1, mobile 390×844 DPR 2 with 4× CPU slowdown. Median of run p95 intervals in ms with ranges follows.

| View | Desktop | Mobile | Mobile median LCP |
|---|---|---|---|
| Grazing | 7.8 (7.8–8.3) | 12.2 (6.3–14.4) | 392 ms |
| Inclined | 6.4 (6.2–7.5) | 14.5 (10.3–15.5) | 492 ms |

All 12 runs had zero measured CLS and no callback gaps above 25 ms. Local files total under 12 KiB per study. See angles-bench.json for frame means, duration, heap samples and run values. Both passed 320px width, pointer, reversal, stable still, simulated context loss and end hash reload checks. Four recordings and 36 captures are local. Physical mobile GPU, Safari, network delivery and field metrics remain unverified.

Subjective rubric in originality, composition, motion, usability and performance order: Grazing 9/9/9/9/9 (9.0), Inclined 9/8/9/8/9 (8.6). Prefer Grazing for clearer type separation and shadow. Await owner review before integration.

## Phase 01 · Event Horizon lensing revision

Open lensing.html beside the earlier galleries. The new isolated lens.html uses a single WebGL2 fragment pass, seeded noise, curved upper and lower images, directional emission and a separately projected foreground disk. The shader uses pixel derivatives to suppress mobile aliasing. The Canvas2D fallback renders on demand. Original portrait, masks, typography and scroll controls are retained.

Three local Chrome runs per profile using the portrait protocol. Median p95 callback interval moved from 15.6 to 15.3 ms on desktop and 35.4 to 11.5 ms on 4× CPU-throttled mobile emulation. Refined ranges were 14.4–15.6 and 11.3–13.8 ms. Compare ID 6 in lens-bench.json to ID 7 in lens-refined.json. Physical phone GPU and battery cost remain open. Checks passed for 320px overflow, pointer response, scroll reversal, hash reload, stable reduced motion and simulated context loss. Review evidence includes 36 captures and four recordings. Owner selection pending.

## Phase 01 extension · portrait comparison

Open portraits.html beside the initial review gallery. Event Horizon uses procedural Canvas2D arcs, radius-dependent particle orbits, an artistic star deflection field and reversible scroll tilt. Crescent Bloom has a separate portrait treatment. Both use a byte-identical copy of the portfolio’s professional-800.jpg, a silhouette mask, cool grading, feathered shoulders and independent foreground movement. The original lab remains available.

The first comparison exposed rectangular shoulder edges and an opening in the rear ring. The revision feathers the portrait and interpolates the ring bend. Mobile uses lower particle and curve density and a DPR cap of one. Evidence includes 36 captures and four forward/reverse videos. Desktop and mobile checks used local Chrome files, three runs per profile, 1440×900 DPR 1 and 390×844 DPR 2 at 4× CPU slowdown. See portrait-initial.json, portrait-bench.json and portrait-settled.json for initial, optimized and warmed runs. IDs 4 and 5 identify Horizon and portrait Bloom respectively.

Median warmed p95 frame intervals were 17.5 and 42.1 ms for Horizon, 14.5 and 25.0 ms for Bloom on desktop and mobile respectively. Horizon missed the mobile target in all three warmed runs. One earlier desktop startup sample stalled for over two seconds. Bloom is the lower-cost portrait study. Keep Horizon experimental pending further mobile optimization and real-device review. No integration approved.

Phase 00 approved at 184fd8d. Phase 01 delivered for owner review. Phase 02 awaits selection. Local evidence is linked in the PolPol cosmos handoff. The lab runs from its own index.html, outside the production build. No dependencies added.

## Review

Subjective scores out of ten. Weights are 25%, 25%, 25%, 15%, 10%. Owner acceptance requires at least 8 overall and 7 per category.

| Study | Originality | Composition/type | Motion | Usability | Performance | Weighted |
|---|---:|---:|---:|---:|---:|---:|
| Crescent bloom | 8 | 9 | 9 | 9 | 9 | 8.75 |
| Umbra transit | 8 | 8 | 8 | 9 | 8 | 8.15 |
| Refracted corona | 9 | 8 | 9 | 8 | 7 | 8.40 |

Recommend Bloom. Its narrow blue light gives the name breathing room, and the receding disk remains legible against dust at the final checkpoint. The first pass lost most stars because glow drawing replaced the star fill. Restoring it and raising dust opacity brought back depth. Transit uses two Canvas2D disks to expose a moving amber crescent. Removing a blue lip made the occlusion cleaner, though the warm palette departs from the board and the crescent nearly vanishes mid-scroll. Corona combines a WebGL2 distance field with curved Canvas2D star positions. Faster radial falloff reduced contour repetition around the title. The violet interference pattern is expressive but can draw attention from the identity.

The three studies share a seeded procedural sky, angular rim rays, cached gas, damped pointer input, scroll velocity trails, and a heading that contracts while its italic second line shifts. The board informed composition only. All graphics are generated locally. Typography uses installed Times New Roman, Georgia and Arial with generic fallbacks. No font or third-party imagery redistributed. A broader open-font audition remains pending. The lab links to the existing public projects and contact anchors.

## Benchmarks

Three headless Chrome runs per study and viewport. Windows i7-13700HX host, Intel UHD and RTX 4060 Laptop GPU available, active adapter and power mode unverified. 1440×900 DPR 1 native CPU, 390×844 DPR 2 with animated resolution capped at 1.5 and 4× CPU slowdown. Local files without network simulation. Two-second forward/reverse sine sweep with synthetic pointer input. Some verification tasks overlapped the benchmark. Values below are medians of per-run mean, median and p95 callback intervals in milliseconds, followed by the p95 range. Data includes elapsed time, approximate JS heap samples, visibility and >25 ms share in bench.json.

| Study | Desktop | Mobile | Mobile LCP median (range), ms |
|---|---|---|---|
| Bloom | 6.07 / 6.1 / 6.5 (6.4–6.6) | 12.45 / 12.1 / 18.3 (18.2–18.4) | 1032 (296–1196) |
| Transit | 6.86 / 6.1 / 12.1 (6.3–12.2) | 10.06 / 12 / 18.1 (12.4–24.2) | 936 (344–1144) |
| Corona | 6.18 / 6.1 / 6.5 (6.3–6.8) | 6.93 / 6.1 / 12.2 (6.2–30.2) | 1288 (688–1428) |

All measured CLS values were zero. Corona exceeded 25 ms at p95 in one mobile run with about 5% long intervals. Treat callback cadence as a lab proxy. The Phase 00 2.71 s mobile LCP included network throttling and the entire portfolio. These local measurements cannot establish a production improvement.

## Checks and outstanding gates

Build, lint and 34 existing unit tests passed. The isolated build restored baseline JS and CSS hashes. Browser checks at 320px covered pointer state and pixel change, full progress and reverse, stable motion-off pixels, overflow and forced WebGL loss. Gallery includes desktop/mobile videos and five checkpoints plus stills at all three widths. Recordings are scripted smooth scroll with pointer movement. Actual device touch, Safari, manual zoom and contrast review, Lighthouse, field INP, GPU memory, and deployed CSP remain open. Recheck these before release. Owner chooses the direction before any integration.

Learning summary for review — a single normalized scroll position makes reverse motion predictable. Comparing frame-time ranges exposed a slow Corona run that the median alone concealed.

## Final Phase 01 approval

The approval-linked Grazing lab source is archived with its SHA-256 manifest and Phase 03–04 integration plan in [docs/cosmos/phase-01/grazing](cosmos/phase-01/grazing/README.md).

- Status: APPROVED.
- Selected hero: Event Horizon — Grazing.
- Portrait removed from the redesigned portfolio.
- Original portrait asset preserved.
- Approved palette: deep black, midnight blue, warm ivory and amber.
- Original procedural GLSL graphics retained.
- No 3D models or static black hole backgrounds.
- Existing portfolio content and production deployment preserved.
- Physical-device performance and Safari verification remain outstanding.
- Phase 02 authorized: design system and animation architecture.

## Phase 02 approval

- Design system and animation architecture approved.
- Mobile median LCP improved to 1.724 seconds.
- Automated and manual acceptance checks passed.
- Original Grazing shader archive verified: five SHA-256 checks passed.
- Physical-device testing remains outstanding.
- Phase 03 authorized.

## Phase 03 — procedural background engine (2026-12-13, owner review pending)

The fixed field shares one seed and one controller across all six sections. Depth changes the pointer displacement, scroll travel and signed trail length. Scene colors ease between registry entries. The same particle data drives WebGL2 point sprites or Canvas2D after context loss. Canvas2D has sharper stars and simpler tails. The CSS field remains if both contexts fail or motion is off. Hidden tabs cancel scheduling and reset velocity. Idle draws are capped at 20 Hz, while interactions use the controller's frame cadence. Quality controls particle count and backing resolution.

The first render had isolated circular dust patches and faint highlights. Broader, softer, warped dust and brighter near stars keep the name clear. The Phase 02 hero study is unchanged. All five Grazing SHA-256 checks passed with no archive diff. No Phase 04 art, new dependencies or content changes.

### Production preview evidence

Local evidence directory under the Codex visualization root for 2026/12/13, session 01a26dd8-ded6-7542-a852-d3da678251a8/phase03. See draft.png, 1440.png, 390.png, 960.png (forced Canvas2D), about1440.png and about390.png (18% scroll), 1440.webm and 390.webm (forward/reverse), benchmark.mjs and phase03-metrics.json.

Three visible cold-cache headless Chrome 158 runs per main viewport, same Phase 02 wheel sequence and mobile menu tap. Windows host lists RTX 4060 Laptop and Intel UHD, active adapter and power mode unverified. Mobile uses 4× CPU slowdown, 150 ms latency, 200000/93750 bytes/s down/up. Recording was separate. Values are medians of per-run statistics. Interval samples are browser animation callbacks during the scenario, not GPU presentation times.

| Viewport | Mean / median interval (ms) | p95 ms (range) | Over 25 ms | LCP ms (range) |
| --- | --- | --- | --- | --- |
| 1440×900 DPR 1 | 9.57 / 8.7 | 14.5 (14.2–14.5) | 0% | 312 (304–2252) |
| 390×844 DPR 2 | 12.98 / 9.9 | 22.3 (20.9–22.6) | 3.65% | 2320 (2168–2336) |

Both targets met, but mobile has less margin than Phase 02 (1724 ms LCP, 20.4 ms p95). Menu tap event duration proxy 208–288 ms exceeds 200 ms. Check on a real phone before drawing conclusions about INP. CLS 0, initial transfer 90,601 bytes, entry JS 78.65 kB gzip. Raw data includes heap estimates and elapsed time. No axe violations or horizontal overflow in sampled views. Build, privacy, lint, 39 unit tests and 10 Chrome tests passed. Codebase Memory transport closed, verified directly.

### Owner acceptance

- [ ] Inspect star brightness, haze and text contrast on desktop and phone. Compare the Canvas2D view.
- [ ] Move the pointer, scroll quickly in both directions, then stop. Check trail decay and continuous color changes.
- [ ] Check keyboard anchor navigation, touch menu latency, motion toggle, OS reduced motion and tab resume on physical hardware including Safari.
- [ ] Record owner decision before advancing. No publication.

## Phase 03 approval

- Procedural cosmic background engine approved.
- All manual acceptance checks passed.
- Mobile LCP: 2,320 ms.
- Mobile p95 frame interval: 22.3 ms.
- Original Grazing shader archive preserved.
- Physical-device verification remains outstanding.
- Phase 04 authorized.

## Phase 04 · Cinematic Grazing hero · 14 December 2026 · awaiting owner review

All five SHA-256 entries matched before integration and after verification. Archive unchanged. The fragment in src/motion/grazing.glsl matches the archived template with HIGH_VIEW resolved to false, guarded by a source comparison test. The renderer uses the approved seeded RG texture, full-screen triangle, plasma, lensing and framing. The shared controller supplies pointer damping, elapsed time and reversible progress to the shader and DOM heading. Native scrolling drives the sticky composition on tall screens. No extra animation loop, dependencies, portrait or content changes.

### Visual comparison

Local evidence under the Codex visualization root for 2026/12/14, session 01a272dc-55c4-7d60-811c-7bdfae3e9347. Open review.html for side-by-side archive and app captures at 1440×900 and 390×844, plus warp1440.webm and warp390.webm. Checkpoints at 0, 25, 50, 60, 78 and 100 percent use each page's own travel to the endpoint. Animation clocks differ. Additional 320 and 768 px checks and final production benchmark captures are in the same folder.

Opening shadow, bright rim, diagonal plasma and title scale match the study. The portfolio retains its header, copy and buttons. Phone copy follows the disk visually. Adaptive resolution can soften fine detail. The standalone study holds the disk through the end. Here the existing foreground stars stretch radially with speed, then settle. The disk shrinks and fades at 58–90% desktop and 50–67% phone, keeping the About heading clear. A tablet mask protects copy contrast. Motion off retains the CSS still. Context loss falls back to the still and Canvas2D field. Restoring a deep link and switching motion now preserve the Projects heading within 1 px in Chrome.

### Verification

Build, privacy check, lint, 40 unit tests and 13 Playwright Chromium tests passed. Tests cover shader identity, steering, reverse scroll, reduced motion, context loss, hidden tabs, keyboard navigation, anchor reload and pause/resume. No axe violations or horizontal overflow at sampled benchmark widths.

Three fresh visible headless Chrome 158.0.8127.109 contexts per main viewport, cache disabled, local production preview. Same Phase 03 wheel sequence and mobile menu tap. Windows host lists RTX 4060 Laptop and Intel UHD, active adapter and power mode unknown. Desktop DPR 1 native CPU. Phone DPR 2, 4× CPU slowdown, 150 ms latency and 200000/93750 bytes/s down/up. Values are medians of per-run browser callback statistics in ms. See benchmark.mjs and phase04-metrics.json for elapsed times, heap samples, raw runs and errors. These intervals do not establish GPU presentation rate.

| Viewport | Mean | Median | p95 (range) | Over 25 ms | LCP (range), ms | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1440×900 | 7.7 | 6.3 | 12.3 (12.1–13.2) | 0.34% | 276 (236–2896) | 0 |
| 390×844 | 10.5 | 7.0 | 19.6 (18.2–21.6) | 2.95% | 2428 (2372–2436) | 0 |

Entry JS 81.10 kB gzip vs 78.65 previously. Initial transfer 93,281 vs 90,601 bytes. Phase 03 mobile p95 was 22.3 ms and LCP 2320 ms. Mobile remains under 25 ms and 2500 ms with limited load margin. First desktop LCP was an outlier. Menu tap proxy 232–320 ms exceeds 200 ms. Field INP, Lighthouse, Safari and physical device checks remain open.

### Owner review

- Compare opening and midpoint framing, plasma, text contrast and the timing of the transition in both directions.
- Check touch, menu responsiveness, keyboard focus, motion control and anchor reload on a phone and desktop.
- Record the owner decision before advancing. No publication.

### Phase 04 mobile responsiveness follow-up · 14 December 2026

The original Chrome trace showed 1711 ms of initial layout before renderer startup. On that run a 12 ms click handler was followed by 53 ms of layout, paint and GPU work. Diagnostic taps still exceeded budget with WebGL draws disabled (272 ms) or reduced motion (280 ms). Instrumented runs are diagnostic only. The shader alone did not explain the delay.

- Let the browser skip offscreen section layout during the first narrow-screen paint. Restore full layout at hydration before measuring scene positions. Direct hash visits bypass the optimization. This moves work later, so LCP alone does not establish input readiness.
- Keep the mobile navigation laid out on its own layer. While closed it is inert, transparent and excluded from accessibility navigation. A native button click synchronizes the panel and expanded state without rendering both link lists again. CSS draws the plus/minus inside a fixed space. Retain escape, focus return, outside dismissal and keyboard activation.
- Give header input priority over the next full-screen draw. At zero hero progress skip preparing CPU particle positions that the opaque WebGL pass would discard. Canvas fallback and the moving starfield still receive full updates. No change to the GLSL, render scale, typography, easing or warp mapping.

Used the identical production benchmark script, mobile 390×844 DPR 2 with 4× CPU throttling and the same network, menu tap and forward/reverse wheel sequence. Each tap value is the longest Event Timing duration for that interaction. The original series was 320, 232 and 240 ms. The first layout experiment measured 312, 216 and 200 ms. The closed menu still had display:none from the framework. After switching to an inert layer the series measured 184, 168 and 104 ms with median mobile LCP 1520 ms. Repeated after stabilizing the React callback for lint.

| Final build | Menu tap in ms | Median LCP in ms (range) | Mean / median frame interval in ms | Median p95 in ms (range) | Over 25 ms | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Desktop | — | 284 (232–2424) | 9.31 / 8.6 | 14.4 (14.4–14.5) | 0% | 0 |
| Mobile | 184, 160, 160 | 1488 (1452–1576) | 12.02 / 9.4 | 23.9 (21.4–24.9) | 3.69% | 0 |

Median tap fell from 240 to 160 ms. Mobile LCP headroom increased from 72 to 1012 ms. The median mobile p95 rose from 19.6 to 23.9 ms with a narrow margin under 25 ms. Desktop rose from 12.3 to 14.4 ms. Entry JS 81.28 kB gzip and 93,787 bytes initial transfer. Raw runs, heap data and production screenshots are in mobile-verified/ under the same session directory as review.html. The earlier inert menu series is in mobile-final/. Both used the original benchmark.mjs unchanged.

Build, lint, privacy, 40 unit and 14 Chromium tests passed. The new touch regression checks precomputed menu height, closed accessibility state, first tap, active link updates and navigation while animated. Sampled axe and overflow checks clean. All five archive SHA-256 checks passed before and after. No archive diff. These are lab interaction proxies. Check physical mobile frame pacing, early taps during hydration, Safari, Lighthouse and field INP separately. Phase 04 remains at owner review.

### Phase 04 · Navigation underline · 14 December 2026

Previously the active link followed each section crossed during smooth scrolling. The controller now announces the chosen section on an unmodified same-page link activation. While the browser scrolls, the renderer still receives every real scene and progress value. The header holds the chosen link until arrival. Wheel, touch movement, scroll keys and scrollbar input can return control to the visible section sooner. A 200 ms scroll-idle fallback clears an interrupted selection when the destination cannot be reached. This timer does not delay the click response.

The text-width underline expands from the center over 140 ms without changing the navigation layout. Motion off and OS reduced motion remove the transition. Forced colors use a native underline. Header links retain native anchors and keyboard focus handling.

Production build, lint, privacy and all five archive checks passed. 41 Vitest tests and 15 Playwright Chromium tests passed. A browser mutation observer recorded only Contact during the smooth trip from Home. Coverage also includes manual takeover, Enter for the return trip, mobile touch navigation, reduced-motion underline styling, keyboard focus and axe checks.

Same three-run Chrome benchmark in navigation/phase04-metrics.json under the Phase 04 evidence directory. Mobile menu taps 200, 88 and 80 ms. Mobile median LCP 840 ms (832–860), CLS 0. Desktop median p95 frame interval 23.5 ms (19.7–27.0) and mobile 25.0 ms (23.8–25.6). Each had one run over the 25 ms goal. Median frame intervals were 9.9 ms desktop and 10.8 ms mobile. These lab results vary from the preceding build. Check frame pacing on physical hardware during owner review. No shader or quality changes.

## Phase 04 approval

- Owner visual and navigation acceptance passed.
- All 41 unit tests and 15 browser tests passed.
- All five original archive checksums passed.
- Mobile menu responsiveness meets the 200 ms target.
- Optimized mobile LCP measured 1,488 ms.
- Intermittent frame timing above 25 ms remains documented.
- Physical-device, Safari and field INP verification remain outstanding.
- Phase 05 may begin after successful merge.

## Phase 05 · Discovery nebula and About · 14 December 2026 · owner review pending

Verified Phase 04 merge PR #13 at 68badcc before changes. The main branch, origin/main and clean feat/cosmos-phase-05 checkout shared that commit and ae9237a was an ancestor. The previous handoff predated approval. No Phase 06 work.

### Rendering and layout

- Added an original WebGL2 fragment in src/motion/nebula.glsl. Five rotated noise octaves form a fractal field. Two samples bend the coordinates used by the next layer, producing irregular gas filaments and an illuminated ridge. Depth comes from independent cloud, dust and foreground star motion under the existing damped pointer and controller clock.
- src/motion/atmosphere.ts keeps Grazing's exact exit curve. After the disk clears at 90% desktop and 67% phone travel, the starfield bridges a dark interval. Gas grows from 91% or 70% to the About anchor. It fades smoothly as the reader leaves. Scroll position controls the blend in either direction. No second animation loop, canvas or simultaneous full-screen shader draws. The renderer reuses the seeded texture and compiles the nebula on approach. Canvas2D draws moving gas after context loss. Motion off uses a CSS still without a canvas. No images, models, packages or remote services added for the effect.
- Preserved the supplied profile, education, internship and interest text. Added a measured scale and sighting mark, large serif heading and separate internship and career-interest columns. On phones the sky sits between the heading and lead. A text backdrop protects contrast as the sky moves. Fixed a 7 px mobile overflow that affected native fragment alignment. The mobile About scroll margin keeps the previous section's Explore link clear of the header.
- Header, navigation intent handling, portfolio content modules, archived lab and approved Grazing fragment are unchanged. The controller still tracks input every frame. It avoids submitting rapid consecutive graphics passes below 11 ms, and idles About at a 32 ms draw threshold. Home framing, resolution, elapsed time and transition equations are retained.

### Frame investigation

Reran the original Phase 04 production benchmark before implementation. Desktop p95 reached 31 ms. Isolated 1440×900 sweeps on the merged build measured 25.3 and 25.5 ms p95 with both passes, 24.3 ms with point draws skipped and 22.7 ms with full-screen draws skipped. This indicates pressure from both passes, with host load also variable. Those diagnostic overrides are outside the app. Sharing the hero and About resolution cap avoids resizing the drawing buffer at the transition.

The original wheel sequence stops short of the full nebula. An additional three-run sweep per viewport covered Home → About → Home with a moving pointer, including hash-independent reverse travel. Median callback p95 was 14.1 ms desktop (12.3–14.4) and 19.5 ms phone (18.8–21.5). The corresponding p95 intervals between sampled full-screen passes were 23.1 ms (21.5–23.2) and 24.4 ms (23.6–25.4). These include the intentional dark gap and are browser-side estimates, not GPU presentation times. The sweep used a local preview with 4× phone CPU slowdown and no network shaping. Recording was separate.

### Comparable production benchmark

Three visible fresh headless Chrome 158.0.8127.109 contexts per main viewport, cache disabled, Windows host listing RTX 4060 Laptop and Intel UHD. Active adapter and power mode unknown. Desktop 1440×900 DPR 1, phone 390×844 DPR 2 at 4× CPU slowdown with 150 ms latency and 200000/93750 bytes/s down/up. Same menu tap and wheel sequence as Phase 04. Values are medians of per-run statistics. Tap duration is the maximum Event Timing duration per interaction.

| Build and viewport | Mean / median callback ms | p95 ms (range) | Over 25 ms | LCP ms (range) | CLS |
| --- | --- | --- | --- | --- | --- |
| Merged 04 desktop | 14.53 / 9.1 | 28.5 (24.9–31.0) | 6.51% | 304 (248–2216) | 0 |
| Final 05 desktop | 9.27 / 8.8 | 13.0 (13.0–14.1) | 0% | 360 (316–2640) | 0 |
| Merged 04 mobile | 12.16 / 8.0 | 23.2 (22.6–24.0) | 3.07% | 1396 (1276–1440) | 0 |
| Final 05 mobile | 12.65 / 10.1 | 21.0 (20.2–23.2) | 3.10% | 1664 (1624–1696) | 0 |

Final mobile tap durations 192, 168 and 128 ms vs 168, 112 and 112 ms on the baseline. All passed 200 ms, with less margin. Mobile LCP increased 268 ms and still cleared 2500 ms. Initial transfer increased from 94,173 to 96,863 bytes and entry JS from 81.54 to 83.35 kB gzip. One desktop cold start reached 2640 ms. Before the final short-screen contrast adjustment, a mobile run reached 26.5 ms p95. The final six comparable runs passed the frame target. Variance, recording overhead and the tighter mobile margins warrant real-device review.

### Evidence and owner checks

Local evidence under the Codex visualizations directory for 2026/12/14, session 01a272dc-55c4-7d60-811c-7bdfae3e9347/phase05. Open review.html for 1440×900 and 390×844 captures, reading positions, Canvas2D fallback, motion-off views, 320 and 768 px checks and forward/reverse WebM recordings. See baseline/phase04-metrics.json, final/phase05-metrics.json, journey.json and baseline/cost.txt. Raw benchmark files include duration, heap and browser details.

Axe found no violations on the sampled pages or in the About region with motion on and off. Contrast over animated pixels required a separate check. Rendered backgrounds sampled under text rectangles at 1440, 390 and 320 px exposed low contrast behind the italic title on short phones. After shading the title, all 12 sampled states cleared the large and body text thresholds, with minima of 4.86 and 5.29 respectively. See axe.json and contrast.json. These checks do not cover every animation frame.

Production build, lint, privacy, 42 Vitest and 18 Chromium tests passed. All five SHA-256 checks passed before and after. The archive and Grazing shader match HEAD. Coverage includes exclusive passes, reverse travel, WebGL output, context loss, motion off, keyboard navigation, anchor reloads and touch navigation.

- [ ] Review desktop and phone recordings in both directions, readability over gas, the pointer response, motion-off view and Canvas2D.
- [ ] Check physical phone and Safari pacing, keyboard focus, early taps and zoom. Lighthouse and field INP remain unverified.
- [ ] Wait for the owner's Phase 05 decision. No publication or Phase 06 work.

## Phase 05 approval

- All eight owner manual acceptance checks passed.
- Nebula visuals, transitions and About layout approved.
- All 42 unit tests and 18 browser tests passed.
- All five original archive checksums passed.
- All 12 sampled contrast checks passed.
- Desktop p95 frame interval: 13.0 ms.
- Mobile p95 frame interval: 21.0 ms.
- Mobile LCP: 1,664 ms.
- Median mobile interaction: 168 ms.
- CLS: 0.
- Transition-specific frame interval of 25.4 ms remains documented for Phase 10.
- Physical-device, Safari, Lighthouse and field INP verification remain outstanding.
- Phase 06 may begin after successful merge.
