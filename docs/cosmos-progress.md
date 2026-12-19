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

## Phase 06 · Interactive Skills Constellation · 15 December 2026 · owner review pending

Verified PR #14 in local Git. Merge 3852fc5 on main and origin/main has parents 68badcc and 329124b. Work remains local on feat/cosmos-phase-06. The Phase 05 approval above supersedes the previous workspace handoff.

### Stellar atlas

Six hand-drawn SVG trails share the existing procedural sky. Each shape represents one group. The decorative stars do not encode ratings. Skills.tsx reads the names, context and 28 entries directly from src/content/skills.ts. Hover or focus to preview, click, tap or press Enter/Space to select. Arrow keys wrap. The stable panel reserves the tallest entry to protect downstream anchors. All groups remain readable without scripting.

The controller passes the distance to Skills, elapsed time, quality and damped pointer position into src/motion/atlas.ts. Reversing scroll unwinds the formation. Desktop draws the lines progressively. Phones scale and fade prepainted figures to avoid repainting gradients. The shared buffer keeps the same resolution cap across the boundary. Intermittent late frames count toward lowering quality on mobile during About and Skills. The static view retains the original SVG coordinates. Grazing, nebula shaders, navigation, verified content and dependencies are unchanged.

### Production verification

Build, lint, privacy, 42 unit tests and 21 Chromium tests passed. The first Playwright server stalled at teardown. The successful run used the same e2e suite and motion preference against a separately managed Vite preview. New checks cover all six groups, exact entries, hover, keyboard selection, small-screen tap, static positions and reverse travel. All five archived SHA-256 hashes matched.

Axe reported no violations in the sampled atlas views with motion enabled or disabled. Pixel sampling checked the backgrounds under visible text at 1440, 390 and 320 px across three scroll positions plus motion off. Samples cannot cover every frame. Fixes include label shading, orbit clipping, preserving star coordinates in still mode, and reserving panel space before hydration to prevent Projects anchor jumps.

### Performance and review

Chrome production preview, three runs per primary viewport. Mobile uses 390 × 844 at DPR 2, 4× CPU slowdown, 150 ms network latency and 200,000 bytes/s download for the opening benchmark. Desktop uses 1440 × 900. The extra 1280 × 720 check measures startup only. Entry JS grew from 83.35 to 84.73 kB gzip. CSS grew from 7.71 to 8.82 kB gzip.

The separate forward/reverse About–Skills sweep with pointer movement initially reached mobile p95 intervals of 29.9, 27.9 and 29.5 ms. After tuning, desktop frame callback p95 was 15.7, 11.1 and 13.4 ms and mobile was 20.8, 24.3 and 21.0 ms. Skill taps measured 128, 120 and 168 ms. Two mobile p95 intervals between full-screen shader submissions remained above target (24.3, 28.4 and 30.0 ms across the three runs). This metric tracks background passes only and excludes frames drawing just the particle field. Keep it visible for Phase 10. Recordings are separate from timing runs.

| Opening benchmark | Phase 05 median | Phase 06 median | Phase 06 runs |
| --- | ---: | ---: | --- |
| Desktop frame p95 (ms) | 6.3 | 14.1 | 13.3 / 14.4 / 14.1 |
| Mobile frame p95 (ms) | 14.5 | 20.9 | 20.9 / 22.1 / 20.4 |
| Mobile LCP (ms) | 1388 | 1696 | 1788 / 1680 / 1696 |
| Mobile menu interaction, longest event per tap (ms) | 136 | 120 | 160 / 72 / 120 |
| CLS | 0 | 0 | 0 throughout |

The final build was slower on frame cadence and LCP than the matched baseline, within budget. An earlier iteration measured 6.5/11.8 ms, so local variability is substantial. Screen capture raised desktop transition p95 to 28.1 ms. The 12 sampled contrast checks had minimum ratios of 7.39 for body text and 8.73 for large type.

Evidence lives under ~/.codex/visualizations/2026/12/15/01a27772-c7ba-7460-9545-7e1653969b03/ with review.html, phase05-metrics.json, phase06-metrics.json, journey.json, axe.json, contrast.json and evidence/ scripts and logs. Both WebMs played in Chrome and the gallery images decoded.

- [ ] Owner review of desktop and phone formation, reverse travel, star brightness, keyboard, touch and still layout.
- [ ] Physical phone, Safari, Lighthouse and field INP remain unverified. Synthetic interaction times are local browser samples.
- [ ] Await approval. No publication or Phase 07.

### Owner refinement · technology marks · 15 December 2026 · review pending

Kept the approved constellation paths, motion curves, input behavior and surrounding sections. The panel now shows a local mark above each label. Comparison with 3852fc5 verified that all six groups and all 28 original items remain. Added ChatGPT for feature planning and OpenAI Codex for implementation, debugging, testing and code review. The existing learning and AI-assisted exposure qualification remains visible.

The 24 brand marks and six illustrative symbols are documented in [skill-marks.md](cosmos/skill-marks.md). public/skills/marks.svg includes both MIT notices. The Phaser SVG is byte-identical to the upstream vector. Its first paint uses a cached proportional preview when canvas is available. The static image remains the fallback. Names are accessible independently of the artwork. No runtime dependency or third-party request was added.

Static React elements are reused when the selected group changes. The controller gives input priority on the map as it already did in the header. Profiling isolated expensive cold paints of Frameworks and Databases. Flat SQLite and Bootstrap variants and caching Phaser reduced the delay. A combined strip experiment was slower and was discarded. The final entry bundle is 85.24 kB gzip and CSS is 9.05 kB gzip.

The six final forward/reverse sweeps measured desktop callback p95 of 6.7, 6.5 and 6.6 ms and throttled mobile p95 of 24.2, 24.4 and 23.9 ms. Mobile full-screen background submissions still measured 30.5, 36.1 and 30.1 ms at p95. The sweep activated Frameworks, AI, Databases, Learning, Tools and Programming in sequence. Of 36 selections, 34 were within 200 ms. The first Frameworks selection reached 248 ms desktop and 208 ms phone. The next two runs measured 32 and 32 ms desktop, 120 and 168 ms phone. Zeroes in selections.json mean no Event Timing entry above the reporting threshold. Cold interaction remains an open performance item.

The opening benchmark used the same Chrome setup as above. Median desktop/mobile frame p95 was 6.6/12.5 ms. Mobile LCP was 1756, 1552 and 1672 ms (median 1672 ms vs 1696 ms before refinement). CLS was zero and menu interactions peaked at 112 ms. The two local SVG resources transferred 21,885 bytes together. Benchmark fluctuations across sessions limit direct comparisons.

Final build, lint, production privacy checks, all 42 unit and 21 Chromium tests, and five original hashes passed. Added checks for rendered SVG geometry and loaded artwork alongside exact group labels. Axe sampled Frameworks and AI at four widths. All 21 text contrast samples passed across six groups and reduced-motion AI at 1440, 390 and 320 px. The studio artwork was visually checked separately. Device and Safari checks remain open.

Review the 24 screenshots under the previous evidence directory in panel/review.html. Select a viewport and group. The panel subdirectory contains phase06-metrics.json, selections.json, contrast.json, axe.json and evidence/ logs. Earlier trials are separate. Await owner review of the label layout, AI wording and cold interaction timing. No publication or Phase 07.
### First Frameworks selection · profiling and optimization · 15 December 2026

Reproduced the delay in a fresh Chrome process. In the direct desktop profile, both local resources were loaded more than 3.6 seconds before the measurement and all paths had geometry. Event Timing recorded 328 ms. Layout took at most 0.92 ms, main-thread paint 0.79 ms and the longest GPU raster flush 292 ms. Hiding all eight marks for diagnosis measured 24 ms. Hiding only Phaser still took 256 ms. Hiding the first four marks measured 80 ms and hiding the last four measured 232 ms. These are separate runs with overlapping CPU and GPU work, so the numbers are not additive. WebGL calls took at most 0.1 ms on the calling thread in the desktop trace with no program compilation or linking recorded during selection.

The fix extends the existing Phaser preview cache to every Frameworks mark. Seven SVGs were extracted from the sprite with identical path data and view boxes. Bootstrap keeps the same purple. Low-priority same-origin images are drawn once into small canvases as they load. The original vector remains available until its preview is ready and when canvas is unavailable. This trades seven extra local image requests and about 704 KiB of raw RGBA preview pixels for less first-use GPU work. No dependency or external request was added. See [mark provenance](cosmos/skill-marks.md).

The desktop trace after caching measured 24 ms with a 15.4 ms maximum raster flush. The 4× throttled mobile trace improved from 552 ms to 224 ms with tracing active. Diagnostic traces are separate from the timed selection runs. An experiment combining lazy image loading with a different mobile submission interval made the transition slower. It was discarded. Checksums confirm the animation controller and atlas animator match their pre-investigation versions. Skill text and the constellation artwork are unchanged.

The selection protocol uses three 1440 × 900 and three 390 × 844 runs, with fourfold CPU throttling and DPR 2 on mobile. Every run crosses About and Skills in both directions, returns to Skills and selects Frameworks, AI, Databases, Learning, Tools and Programming. Each value is the longest reported interaction event for that selection. Zero means below the 16 ms reporting threshold.

#### Saved checkpoint · 15 December 2026 · owner review pending

Local branch feat/cosmos-phase-06 at 3852fc5, uncommitted. The retained build uses the Frameworks preview cache with the original controller, shader schedule, animations and skill content. A new Chromium test verifies eight populated canvases before selection and the SVG fallback with canvas disabled.

| Latest retained-build run | Frameworks | AI | Databases | Learning | Tools | Programming | Transition p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop 1 | 16 | 40 | 16 | 16 | 16 | 0 | 6.3 |
| Desktop 2 | 16 | 16 | 16 | 16 | 16 | 0 | 6.2 |
| Desktop 3 | 24 | 24 | 16 | 24 | 16 | 0 | 17.1 |
| Mobile 1 | 256 | 128 | 120 | 80 | 88 | 88 | 18.8 |
| Mobile 2 | 152 | 144 | 80 | 80 | 168 | 160 | 24.3 |
| Mobile 3 | 56 | 40 | 40 | 24 | 48 | 32 | 12.1 |

All figures in ms. The first retained-build sweep passed 36/36 selections but one mobile transition reached 30 ms p95. The repeat passed 35/36 and all six frame targets. One first Frameworks tap still exceeded 200 ms, so consistent mobile performance is unresolved. The separate mobile background submission p95 values were 30.4, 36.4 and 24.1 ms. Mobile LCP measured 1992, 1840 and 1932 ms. Opening mobile frame p95 peaked at 12.2 ms and CLS was zero.

Build, lint, privacy, 42 unit tests, 22 Chromium tests, eight axe samples, 21 contrast samples and five archive hashes passed. All 30 marks retained their geometry. Raster edges can differ from a vector draw. The 320 px screenshot comparison included a two-pixel scroll offset.

Evidence is in ~/.codex/visualizations/2026/12/15/01a27772-c7ba-7460-9545-7e1653969b03/panel/timing/. Use preview-only.json and selections.json for the retained build, phase06-metrics.json for opening performance and trace-before/trace-after for direct profiles. The batched and lazy experiments were reverted. See review.html, geometry.txt, visual-check.json, axe.json, contrast.json and evidence/ for captures, scripts and logs.

Next session should resume at the missing event-breakdown.json. Run the saved breakdown harness in isolation, identify whether the slow phone tap waits for input, JS or presentation, then retest the smallest justified change. Preserve the approved look and rerun all 36 selections, mobile opening, contrast, accessibility and regressions before approval. Physical phone, Safari, Lighthouse and field INP remain open. No publication or Phase 07.

### Phase 06 mobile selection follow-up · 2026-12-15

- The earlier 256 ms Frameworks event was intermittent. Before edits, first mobile taps measured 192/176/160 ms. Click dispatch began 110–150 ms after input and handlers took 6–11 ms. A tap previewed the panel during focus, adding 24–25 ms before mouseup. Restricting focus previews to focus-visible reduced this gap to 2–3 ms. Taps now select on click. Keyboard and hover previews remain available.
- Focus alone still produced 216/208/192 ms. Pacing shader draws by actual start time produced 160/160/200 ms but mobile transition p95 reached 35–40 ms. Reverted that trial. Temporary layer isolation showed costs in both SVG and WebGL. The controller now measures button bounds during layout, skips offscreen mobile SVG updates with a 64 px glow margin and avoids redundant style writes. Preserved the SVG cache, shader schedule, animation curves, marks and skill content.
- Production Chrome, three runs per viewport, six selections each. All 36 within 200 ms, desktop max 80 ms and mobile max 176 ms at 390 px DPR 2 with 4× CPU slowdown. First mobile Frameworks taps took 152/128/168 ms. This sample cannot rule out future spikes.
- Mobile LCP 2064/2208/2276 ms, opening p95 20.4/18.4/17.3 ms, CLS zero throughout. Transition callback p95 desktop 25.5/24.5/23.1 ms and mobile 40.9/24.3/30.1 ms. Mobile background draw intervals reached 50.7 ms p95. The 25 ms target remains inconsistent. Separate Menu taps took 216/88/96 ms. First desktop LCP was 3004 ms, then 344/224 ms.
- Build, lint, privacy, 42 unit tests, 23 browser tests including focus and tap ordering, five archive hashes, eight axe scans and 21 contrast states passed. Local gallery verified at four widths. Evidence under panel/timing/resume in the Phase 06 visualization folder.
- Paused for owner review. If authorized, trace missed transition frames and Menu input on a physical phone, compare compositor and main-thread timings and check Safari. Field INP remains unverified.

### Phase 06 — Final Owner Acceptance

- Date: 2026-12-15
- Status: Approved
- All six final owner acceptance checks passed.
- Constellation design, technology logos, ChatGPT and OpenAI Codex integration approved.
- All 36 skill selections passed the 200 ms target.
- 42 unit tests and 23 browser tests passed.
- Mobile transition p95 of 24.3–40.9 ms and navigation Menu tap of 216 ms deferred to Phase 10.
- Physical-device and Safari verification remain outstanding.
- Approved for commit and merge.

### Phase 07 · Project gallery and case studies · 2026-12-15

Started from clean feat/cosmos-phase-07 at 0495d97, the Phase 06 merge through PR #15. Git history superseded the earlier local handoff. Used the owner's attached screenshot for the layout, keeping the approved site navigation and motion controls.

- One case study at a time with the original eight records, category filter, features, technologies, limitations, source attribution and AI disclosure. Seven public repositories and the BiteMenu and Fortress Defense demos returned HTTP 200 on December 15. PolPol AI retains its private-source label.
- Five existing previews plus the local BiteMenu and Monster Hatchery captures and a privacy-safe crop of the Help Desk dashboard. See docs/project-evidence.md. No additional runtime dependency, service or paid asset.
- Previous/next, eight direct indicators, arrow keys within Projects, touch gestures, polite status, reduced motion, image failure fallback and a static list without scripting. Direct links use `?project=company-erp#projects`. The shared controller drives reversible entry and quality-dependent desktop drift. The carousel prepares adjacent images near the viewport.
- Evidence is in the local Phase 07 visualization folder. review.html switches between eight projects and four widths. 1440.webm and 390.webm show scrolling in both directions. The recordings document the design before the final input scheduling changes.

#### Benchmarks

Chrome 158 production previews, three runs each at 1440 × 900 and 390 × 844. Phone emulation used DPR 2 and 4× CPU slowdown. Opening runs used a cold cache and 150 ms latency with 200 kB/s download on mobile. Phase 06 had no carousel. Compare its opening scenario directly and report gallery interactions separately.

| Opening measurement | Phase 06 | Phase 07 |
| --- | --- | --- |
| Mobile LCP, ms | 1652 / 1004 / 1056 | 1608 / 1728 / 1596 |
| Mobile frame p95, ms | 17.4 / 6.2 / 6.2 | 14.6 / 18.2 / 15.2 |
| Desktop frame p95, ms | 6.3 / 6.3 / 9.7 | 6.4 / 14.0 / 14.4 |
| Mobile Menu, ms | 192 / 40 / 40 | 112 / 72 / 72 |
| CLS | 0 | 0 |

Mobile median LCP rose from 1056 to 1608 ms. The opening remained within budget. These measurements preceded a final change confined to the Projects controls and stage. Transition and input timings are lab samples, not field INP. First switches varied across runs. After adjacent decoding, 46/48 met 200 ms with a 232 ms desktop PolPol AI switch and 208 ms mobile Driver Audit tap. A targeted follow-up confirmed all eight images loaded and measured only 1–2 ms in desktop click handlers. The mobile click arrived 105 ms after input and took 26 ms to process. The final trial avoids redundant transform writes, drops the phone stage transform at rest and sets touch-action on the controls.

Latest transition runs (touch/perf.json) measured 47/48 switches within 200 ms. All 24 phone selections passed with first taps of 176/200/168 ms. The first desktop Driver Audit switch took 240 ms. Desktop entry p95 was 6.4/6.3/26.9 ms and reverse 10.1/14.3/26.0 ms. Mobile entry p95 was 26.6/28.0/28.7 ms and reverse 26.9/27.3/18.1 ms. Earlier transition sweeps peaked at 21.8 ms on mobile. The 25 ms target is inconsistent and the interaction target remains open. Recording sessions were separate from benchmarks.

Build, lint, privacy, five Grazing hashes, 44 unit tests and 26 browser tests passed. A navigation underline failure during concurrent capture passed in the subsequent browser run and the nine focused tests after the last input change. Axe found no violations in 32 carousel states. Text contrast passed 64 sampled viewport positions. Gallery image decoding and playback of both recordings verified.

Paused for owner review. Next, if authorized, profile cold Driver Audit raster and compositor work and compare the transition on physical mobile hardware under controlled load. Safari and field INP remain unverified. No publishing or Phase 08.

### Phase 07 — Owner Acceptance

- All ten manual acceptance checks passed.
- Approved cinematic single-project showcase with eight authentic project screenshots.
- Owner approved deferral of documented performance exceptions to Phase 10.
- Approved for Git publication and merge following successful CI verification.

### Phase 08 · The Journey and The Final Horizon · 2026-12-16

Started on clean feat/cosmos-phase-08 at 320610d, the Phase 07 merge through PR #16. GitHub reported success for the Portfolio checks run on 86506ae. The preceding local handoff predates the owner acceptance and merge.

- Experience retains the two original internship records and duties, education status, expected graduation and unavailable résumé. No additional qualifications or skill claims were inferred. Golden timeline nodes, a growing line and staggered text follow the viewport in both directions.
- Contact uses the owner’s closing headline, existing entry-level interest statement and only the verified GitHub profile. The full-width planetary arc, atmosphere and sun use CSS gradients. A seeded texture is drawn once near the horizon at adaptive quality. The existing renderer continues to handle stars and pointer response. No new runtime dependency, asset request, model or animation loop.
- The shared controller measures milestones at layout changes, updates scroll progress and clears motion styles on teardown. Static and reduced-motion views retain all content and the CSS sunrise. Narrow-screen and keyboard coverage includes missing canvas support and disabled JavaScript.

#### Phase 07 comparison

Production Chrome previews used the same opening script on the merge checkout and this branch. Three fresh contexts at 1440 × 900 and 390 × 844, plus a 1280 startup check. Mobile emulation used DPR 2, 4× CPU slowdown and 150 ms latency at 200 kB/s for opening. Values in milliseconds except CLS.

| Measurement | Phase 07 | Phase 08 |
| --- | --- | --- |
| Mobile LCP | 1768 / 1840 / 948 | 1520 / 2096 / 1700 |
| Mobile opening frame p95 | 12.3 / 12.2 / 6.4 | 6.9 / 12.2 / 12.1 |
| Desktop opening frame p95 | 6.3 / 6.4 / 6.4 | 6.3 / 6.4 / 6.5 |
| Mobile Menu event duration | 72 / 72 / 32 | 56 / 136 / 72 |
| CLS | 0 | 0 |

Separate Phase 08 sweeps scrolled from Projects to Contact and back over 4.8 seconds each way. Desktop frame interval p95 was 6.4 ms both ways in all runs. Phone forward p95 was 12.3/12.3/12.3 ms and reverse was 12.2/12.2/11.9 ms. GitHub control activation peaked at 16 ms desktop and 56 ms mobile with outbound navigation prevented. These measure animation callbacks and lab events, not full-screen shader cadence, field INP or external page load. Benchmarks preceded final text backdrop polishing. Video recording was separate.

#### Verification and review

Build, lint, production privacy, all five Grazing SHA-256 hashes, 44 unit tests and 29 browser tests passed. Eight scoped axe scans across 1440, 768, 390 and 320 px found no violations or horizontal overflow. Two initial contact contrast failures led to a darker local text backdrop. Final sampling across 36 scene positions produced 402 passing text readings, with minima of 5.79 for normal text and 3.61 for large text. The scroll test now checks the actual timeline and sunrise positions instead of expecting full illumination at a section anchor.

Owner review is pending. Preserve all Phase 10 exceptions, including intermittent CI failures, earlier Menu and transition outliers, and the Phase 07 cold Driver Audit switch. No physical phone, Safari, field INP or new hosted CI run was verified. The local Phase 08 review gallery has four viewport widths, reduced-motion views, benchmark evidence and two transition recordings. No publication or Phase 09 work.

### Phase 08 — Owner Acceptance

- All nine manual acceptance checks passed.
- The Journey and The Final Horizon visual experiences approved.
- All six major COSMOS visual sections are implemented.
- Outstanding verification, final-build performance measurements and documented exceptions are deferred to Phase 10.
- Approved for Git publication and merge following successful CI verification.

### Phase 08 · PR #17 discovery CI investigation · 2026-12-16

Both attempts of [Actions run 49713288828](https://github.com/pauljohnsuela64-prog/Personal-Portfolio/actions/runs/49713288828) on fc40f9d failed at the original e2e/discovery.spec.ts:26. Jobs [153138793819](https://github.com/pauljohnsuela64-prog/Personal-Portfolio/actions/runs/49713288828/job/153138793819) and [153141094145](https://github.com/pauljohnsuela64-prog/Personal-Portfolio/actions/runs/49713288828/job/153141094145) each passed the other 28 tests. The five-second predicate expired without a returned pixel count.

**Cause and reproduction.** With the production preview, CI=true, Playwright Chromium 1255, two workers and Windows process affinity restricted to two logical CPUs, the original check failed 4/4. Under one logical CPU both failed again. Playwright API tracing showed a locator screenshot returning after six seconds and another interrupted by teardown. The assertion paid for element stability, full 1440 × 900 screenshot capture, PNG transfer and decoding before examining a small region. This cost is sensitive to contention with SwiftShader. The hosted logs do not include per-call timing. Attribution is based on reproducing the same failure locally.

The controller sets data-scene during scroll tracking before submitting the draw. The instrumented renderer progressed from Home to About and continued drawing as quality stepped from 1440 to 1152 and eventually 720 backing pixels wide. Completed original captures contained 5013 and 5017 bright pixels. No missing shader pass or low-quality color failure was observed.

**Fix.** Only the test helper changed. Capture the composited viewport rectangle (720, 132, 720, 372) before encoding and resize to 150 × 62. This maps exactly to the previous (150, 22, 150, 62) sample in a 300 × 150 representation of the fixed viewport. The input drops from 1,296,000 to 267,840 pixels. Retain the color predicate, both strict thresholds, About and Home scene checks, fallback test and five-second budget. No retry, browser flag, renderer or workflow change.

**Verification.** Identical frozen frames gave zero differing RGBA bytes across all 9,300 sampled pixels for each case. Old and new counts were 4950 for WebGL About, 0 for Home and 4102 for Canvas2D About. The fixed check passed 2/2 under one logical CPU and 10/10 under two, with two workers throughout. All 29 browser tests and 44 unit tests passed. Production build, lint and privacy passed. Chrome mobile opening samples were 1488/1692/1652 ms LCP, 15.2/16.7/14.0 ms frame p95 and 104/64/56 ms maximum Menu duration. Desktop p95 peaked at 12.3 ms and CLS stayed zero. No new axe errors or overflow in the benchmark.

Evidence is saved locally in ci17 under the COSMOS visualization folder. Hosted Ubuntu verification remains pending owner publication. The previous Phase 06 and Phase 07 performance exceptions remain open for Phase 10. Stopped at PR #17 owner review.

### Phase 08 · PR #17 navigation underline · 2026-12-16

[Actions run 49716359582, job 153148933521](https://github.com/pauljohnsuela64-prog/Personal-Portfolio/actions/runs/49716359582/job/153148933521) checked 5c6a587. The discovery optimization passed. The only failure was field.spec.ts:133. With Contact selected, aria-current changed to Experience and back before any manual scroll. This matches the intermittent Phase 07 symptom.

**Cause.** The controller highlighted the requested anchor immediately but also armed a 200 ms inactivity timer on click and every scroll. Smooth scrolling can continue while main-thread scroll events and animation callbacks are delayed. When that timer ran, resumeTracking cleared the destination and published the last sampled scene. The next frame could then highlight an intermediate scene before the browser reached the anchor. This happened before the rendering quality and draw scheduling decisions. The GitHub log contains the resulting sequence. The timing diagnosis comes from local reproduction.

**Evidence.** With CI=true, production preview, Playwright Chromium and two workers restricted to two logical CPUs on Windows, both original focused tests failed. Histories included #contact,#about,#experience,#contact and #contact,#home,#experience,#contact. In one instrumented run, the scroll at 3038 ms reached 1289 px. The timer fired at 3243 ms, the header returned to Home at 3245 ms and the next scroll arrived at 3369 ms at 4108 px. The field entered Experience and the header followed before Contact. A new fake-clock test also failed against the original controller after 350 ms at Experience.

**Fix.** Removed the inactivity timer. Each click immediately selects the newest destination and schedules the existing frame loop, including for reduced motion and same-scene navigation. Scene sampling continues independently. The destination releases when the measured scene matches, on existing manual input signals, or if a different URL fragment supersedes it. A later wheel, key or touch can therefore change the underline normally. No shader, scene geometry, CSS, CI configuration, discovery test, existing assertion or timeout changed.

**Verification.** The instrumented failure changed from 6/6 incorrect histories to 6/6 Contact-only histories while intermediate field scenes still rendered. Six normal and six CPU-limited focused runs passed after timer removal. With the additional history guard, all 12 uninstrumented two-CPU runs passed line 133. Two of those 12 timed out later at line 141 with the field still at Projects after a wheel gesture and keyboard Home. Both instrumented follow-ups (10 and 14 runs) passed the whole sequence. The cause of the later timeout is unconfirmed. No retries were counted as replacements for failures. Rapid navigation, keyboard and phone touch under both motion settings passed 4/4. Unit tests passed 46/46 and the complete two-worker browser suite passed 29/29. Build, lint, privacy and five archive SHA-256 checks passed.

Three desktop and three 4× CPU-throttled mobile samples recorded desktop p95 frame intervals of 12.4/9.1/11.8 ms and mobile 12.1/16.7/22.8 ms. Mobile LCP was 2312/2316/2340 ms, menu interactions peaked at 120 ms and CLS was zero. Desktop LCP was 3660/488/368 ms including cold startup. No new axe violations, overflow or page errors in the samples. Existing Phase 10 exceptions remain open.

**Review gate.** Local evidence in the nav17 folder referenced by the workspace handoff. Hosted CI still describes 5c6a587. Inspect the pending diff before publication and check the new head separately after authorization. If line 141 recurs, capture wheel, Enter, scrollend, hash, scroll position and frame timing on the failing run. No Phase 09 work.

## Phase 09 · Seamless transitions and interaction polish · 2026-12-19

The local handoff still described the uncommitted PR #17 fix. Git showed clean main at d35a979 with 5c6a587 and 4a72b5b merged. No Phase 09 changes, separate checkout, branch or stash were present. Continued from the merged state. No content, shaders, assets, dependencies or CI settings changed.

### Motion and interactions

The scene controller now bounds each colour crossfade to the last half of a section or 55% of the viewport, whichever is shorter. The existing smooth curve keeps colour continuous at all five boundaries. Constellations, timeline nodes and sunrise use that same easing function on absolute scroll positions. The original Grazing and nebula curves are intact. Project entry travel scales down on short screens. Trails shed old momentum on direction changes, pointer drift recentres on blur and controls give brief press feedback with motion enabled. Native scrolling and existing reduced-motion overrides remain in place.

### Keyboard arrival

One of 20 baseline runs on two logical CPUs captured the missed Home arrival. The wheel ended at 4309 ms (4082 px). Header focus at 4758 ms preceded scrolling at 4785 ms and Enter at 4800 ms. Focus and the URL reached Home, but Chromium emitted scrollend at 5165 ms at 3710 px in Projects. This establishes an incomplete native scroll overlapping focus movement. It does not establish an internal Chromium cause.

A keyboard-style activation can now resume its native scroll once at scrollend if the requested section still owns focus, matches the fragment and has not been reached. The existing interruption handlers cancel ownership. A controlled Chromium check stopped navigation at 3700 px. Without input it corrected once to 0 px. With a wheel signal it stayed at 3700 px with zero corrections. Browsers without scrollend retain native behaviour.

The original post-change test completed 19/20 stress runs. In the remaining run the field was already Home at the intermediate check (old line 140). The browser test now records the scene during the aria-current mutation and requires a present, different scene at selection for both Contact and Home. It still checks Contact-only history, manual interruption, actual arrival and Home focus. No timeouts or retries changed.

### Verification and limits

- Final local production build, lint, privacy, 50 unit tests and 29 two-worker Chromium regressions passed. Five archived files matched SHA-256. The revised focused test passed 20/20 on two logical CPUs before the phone scheduling and shader adjustments. Keyboard and touch rapid navigation, PageUp and both motion preferences passed 4/4. The final automatic accessibility checks reported no axe violations or overflow. No physical phone, Safari, field INP or hosted CI was tested.
- Reviewed all six scenes at 1440×900, 768×1024, 390×844 and 320×700. The final anchor sweep passed forwards and backwards at each width. The local review gallery links 24 screenshots.
- Opening benchmark in Chrome with disabled cache, 4× mobile CPU slowdown, 150 ms network latency and 200 kB/s download. The previous Phase 08 navigation check recorded mobile LCP 2312/2316/2340 ms, mobile p95 12.1/16.7/22.8 ms and Menu up to 120 ms. These are historical samples on the same machine, not paired trials.
- Initial Phase 09 mobile LCP reached 2504 ms and frame p95 28.2 ms. A second batch peaked at 2372 ms and 28.3 ms. Mobile now spaces GPU submissions at least 16 ms apart during motion except layout refreshes and extends the existing pressure response to Home. Input and scene tracking still run at display cadence.
- The first scheduling adjustment produced mobile p95 of 25.8/21.3/18.2 ms. One cold desktop sweep missed Skills in the frame samples. Instrumentation identified a 2676 ms WebGL context creation at Home and a 1760 ms blocking shader status query during the first nebula transition. Browsers offering KHR_parallel_shader_compile now begin nebula preparation on the first draw and poll readiness in the existing controller. Stars keep rendering while it compiles. A separate Chromium check with the extension disabled passed the existing nebula appearance and reverse-scroll test via the on-demand path. Context disposal releases a pending program too. The repeat trace showed no long nebula status query, but cold WebGL context creation still took 2261 ms. It remains possible to see stars before the gas is ready.
- Final 7.5-second continuous sweeps included all six scenes in both directions. Desktop p95 was 14.6/14.5 ms and phone 13.6/13.6 ms. These percentiles can conceal individual cold stalls.
- Final opening desktop LCP 3476/392/400 ms, desktop p95 14.5/14.5/14.5 ms. Mobile LCP 2528/2464/2400 ms, p95 24.8/18.2/18.2 ms, Menu 144/128/136 ms and CLS zero. The coldest mobile sample missed the 2500 ms target by 28 ms. Its paragraph appeared with first contentful paint. This is a lab interaction sample, not field INP.

**Owner review pending.** Keep existing Phase 10 exceptions including intermittent CI and performance outliers. The workspace handoff links the local gallery and evidence. The parallel folder contains final-build results. No publication or Phase 10 work.

### Phase 09 — Owner Acceptance

- All eleven manual acceptance checks passed.
- Seamless six-scene transitions and interaction polish approved.
- Keyboard Home navigation recovery approved.
- Existing artwork, content and functionality preserved.
- Owner approved deferral of documented performance exceptions to Phase 10.
- Approved for Git publication and merge following successful CI verification.

## Phase 10 · Performance and accessibility · 2026-12-19

PR #18 merged at 310f8bc. Continued on feat/cosmos-phase-10. See [the Phase 10 audit](cosmos-phase-10.md) for the Phase 00–09 exception inventory, protocols, evidence, resource lifecycle and remaining risks.

- Moved driver preparation off the input thread where supported, queued parallel shader work, reduced idle Home submissions, isolated carousel layout and restored keyboard focus across slide changes. Preserved the Grazing source, skill assets, verified content, fallback paths, navigation recovery and nebula assertions.
- The visible WebGL context call fell from 2327 to 432 ms in single cold traces. Home draw calls changed from 83 to 42 per second. Mobile LCP was 1880/1864/1572 ms and CLS was zero. Menu peaked at 128 ms, skills at 168 ms. Project switches within 200 ms improved from 45/48 to 47/48. One first tap reached 208 ms.
- Continuous six-scene sweeps peaked at 14.5 ms p95. The first throttled opening and About–Skills sweeps reached 26.8 and 25.9 ms. An instrumented cold desktop run reached 32.9 ms. Lighthouse performance was 67 desktop and 66 mobile, below goal. Both profiles scored 100 for accessibility, Best Practices and SEO.
- Build, lint, privacy, 50 unit tests, 32 Chromium tests, 12 final local stress tests and five archived hashes passed. Retain the intermediate reverse-nebula timeout in the risk record. Focused Chromium, Firefox and WebKit checks passed. Six viewport accessibility checks and sampled contrast checks reported no violations. Physical-device, Safari, assistive-technology, hosted CI and field INP verification remain outstanding.
- Review the local screenshot gallery, transition recordings and measurement files linked from the PolPol handoff. No commit, push, merge, deployment or Phase 11 work. Owner review pending.

### Phase 10 final refinement · 20 December 2026 · owner review pending

- Continued from the uncommitted Phase 10 build on feat/cosmos-phase-10, based on 310f8bc. Kept the SVG artwork and deferred canvas preparation until Skills approaches. Isolated initial layout, removed duplicate motion setup, shared particle calculations and kept carousel content stable. One observer helper protects Skills and Projects if observation fails. No shader, content, navigation, dependency or threshold changes.
- The earlier 67/66 Lighthouse results lost almost all of the 30 blocking-time points and about four Speed Index points. Fresh matched runs scored 63/72 to 66/64 on desktop and 64/64 to 68/68 on mobile. The final guarded build scored 77/100 desktop and 73/69 mobile in two additional runs each. Driver timing varied widely. Accessibility, Best Practices and SEO scored 100 throughout.
- Throttled mobile LCP peaked at 1912 ms, opening frame p95 at 18.7 ms and CLS at zero. All 36 skill actions and 46/48 carousel actions were within 200 ms. Retain the 29.4 ms mobile About–Skills sweep, 216/224 ms switches, 3764 ms first desktop LCP and 691 ms cold Projects entry. Instrumented cold runs confirmed severe stalls during driver and shader initialization. All four complete sweeps stayed within 25 ms p95.
- Build, lint, production privacy, all 50 unit and 34 Chromium tests, focused three-engine verification and five archive hashes passed. The timed build passed 12 two-CPU navigation and nebula checks, six-width accessibility review and 140 sampled contrast states. The final guard fixed the initial three failing unit tests and a reproduced blank page when observation was rejected. See [the Phase 10 evidence and stopping point](cosmos-phase-10.md) and the local report linked in the PolPol handoff.
- Recommend owner review before considering a worker renderer. The raster and GPU fence prototypes were excluded. Physical phones, actual Safari, assistive-technology users, field INP and hosted CI remain unverified. No commit, push, merge, deployment or Phase 11 work.

### Phase 10 — Owner Acceptance

- All twelve manual acceptance checks passed.
- Performance and accessibility refinements approved.
- Approved artwork, content and interactions preserved.
- Owner accepts the documented remaining Lighthouse, frame timing, cold GPU startup and carousel performance exceptions.
- Physical-device, actual Safari, field INP and assistive-technology verification limitations acknowledged.
- Approved for Git publication and merge following successful hosted CI verification.
- Phase 11 remains pending.

## Phase 11 · Final verification and deployment preparation · 20 December 2026

**Ready for owner review. No publication authorized.** GitHub confirmed PR #19 merged Phase 10 at 1444c54. The existing branch feat/cosmos-phase-11 was clean at that merge. This supersedes the Phase 10 handoff. The merge check succeeded. The candidate is local and uncommitted.

- Prepared v2.0.0 in the package and lockfile without changing dependencies. Updated the README and draft release notes. Added a [release report and manual acceptance checklist](cosmos-phase-11.md), [deployment and rollback guide](deployment.md) and read-only local or hosted smoke checks. The existing JPEG now declares its actual Open Graph type and dimensions. Clarified the cropped Help Desk screenshot note. Preserved the six scenes, artwork, controls, motion policy, previous CI fixes and thresholds.
- Compared rendered personal information, six groups with 30 skill entries, both internships, education, AI acknowledgment and all eight case studies with the source records. Verified screenshots, alt text, canonical and sharing data, favicon, crawl policy and all five headers. Seven public repository links, two demos and the public GitHub contact returned HTTP 200. PolPol AI has no public source link. No résumé PDF or private contact action shipped.
- Production build, lint, privacy, 50 unit and 34 Chromium tests passed. The default runner needed preview cleanup on Windows after its workers exited. A two-worker rerun passed 34/34 and exited normally. Both smoke modes passed locally. Focused Chromium, Firefox and WebKit checks passed at three widths. Six viewport accessibility checks, 140 contrast samples and all five archive checks passed. The local gallery contains 30 scene screenshots, two silent tours, the project originals and a sharing illustration.
- Read-only inspection found an existing Ready production deployment on Vercel. Production tracks main and uses Node 26.x, while GitHub Actions and local verification used Node 24. Confirm the candidate in a separately authorized preview. No new deployment or release was made.
- Retain all [Phase 10 exceptions](cosmos-phase-10.md), including cold driver stalls, mobile transitions, carousel outliers, Lighthouse variability and historical CI misses. Physical phones, Safari, assistive-technology user testing, field INP, hosted candidate CI and real sharing crawlers remain unverified. The PolPol handoff locates local evidence. Await owner review before any commit, push, merge, deployment, tag or release.

### Phase 11 — Release Candidate Owner Acceptance

- All twelve release-candidate manual acceptance checks passed.
- Final visual experience, content and functionality approved.
- Version 2.0.0 release documentation approved.
- Documented performance exceptions and verification limitations accepted.
- Authorized to commit and publish the release candidate for hosted CI and preview verification only.
- Production deployment, merge, release tagging and GitHub release publication require separate owner approval.
