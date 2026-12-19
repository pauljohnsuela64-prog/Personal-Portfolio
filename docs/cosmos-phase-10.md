# COSMOS Phase 10 · performance and accessibility

## Scope and evidence

Local owner review on feat/cosmos-phase-10. The clean starting point was 310f8bc, the merge of PR #18. The earlier nebula clip, navigation lock, keyboard recovery and approved shader sources remain intact. No project content, dependencies, external services or CI settings changed.

The PolPol handoff points to the local evidence folder. The before folder contains measurements on the merge. The after and trial folders document intermediate builds. The original Phase 10 review used final/metrics. The last build with fallback protection is in refine/checked. The final refinement below compares the saved uncommitted build in refine/base against refine/final. No deployment or hosted CI run was requested.

## Historical exceptions

| Phase | Evidence and action |
| --- | --- |
| 00 | The earlier full portfolio recorded 2.71 s mobile LCP. Compare against a complete throttled document, separately from isolated render trials. |
| 01 | Portrait, Horizon and Corona experiments missed frame budgets. They are retired studies. Preserve the approved Grazing source and verify all five SHA-256 hashes. |
| 02 | Startup exceeded 2.5 s by 436 ms before prerendering. A later cold diagnostic reached 3272 ms. Retain prerendering and separate initial and repeat loads. |
| 03–04 | First desktop LCP, narrow phone frame margin and Menu taps at 232–320 ms. Keep the existing disclosure and check tap timing, pauses, direct anchors and reversal. |
| 05 | Desktop p95 reached 31 ms and one transition reached 25.4 ms. Include continuous scrolling because the opening wheel test covers only part of the journey. Check GPU and fallback gas. |
| 06 | Keep framework rasterization and focus preview semantics. Recheck first Frameworks selection, 216 ms Menu input and 24.3–40.9 ms About–Skills sweeps. |
| 07 | Driver Audit reached 240 ms. Entry and reverse reached 26–29 ms. Test all eight switches, keyboard wrapping, swipes, focus, image failure, static markup and underline stability. |
| 08 | Retain the screenshot clip and destination lock. Exercise intermittent discovery and navigation CI cases under local CPU contention. Include Home interruption and graphics loss. |
| 09 | Investigate mobile LCP at 2528 ms, WebGL creation at 2261 ms, synchronous shader waits and missed startup samples. Capture maximum stalls separately from p95. |

## Changes and trade-offs

A short-lived local worker opens and releases a one-pixel offscreen context once where supported. It pays part of the graphics driver startup cost away from the main thread. The real scene still owns one DOM canvas. Navigation and DOM motion continue during preparation. Worker failure allows normal startup. Turning motion off terminates pending work. All three shader programs start together when parallel compilation is available. The controller polls readiness before asking for link status and binding uniforms. The synchronous fallback remains. Teardown releases pending programs, buffers, textures, observers, event handlers and the frame request.

The controller samples scroll and viewport geometry before writes, avoids repeating hero transforms and spaces idle Home draws. Under phone pressure it reduces submissions. Scene changes bypass the normal draw interval. Touch scrolling no longer drives mouse parallax. Offscreen layout deferral before hydration now also covers desktop, excluding direct fragment arrivals.

Memoized project slides avoid rerendering unchanged siblings. Adjacent images prepare earlier. Layout containment isolates the stage and controls. The active indicator changes thickness via transform, avoiding layout animation. Arrow navigation from an outgoing slide moves focus to the incoming heading. Button focus remains on the controls. An explicit skip-link tab stop fixes first Tab on Windows WebKit. Charset now precedes social metadata in the generated head.

## Protocol

Use the production build, installed Playwright and local Vite preview. The copied local harnesses run from node_modules/.cosmos-tools with the project dependencies. Run benchmarks individually. OUTPUT denotes a fresh local evidence directory. Keep recordings separate from timings.

- Run npm run build and then node node_modules/.cosmos-tools/isolated09.mjs OUTPUT. The retained Phase 09 protocol writes phase09-metrics.json. Three cache-disabled contexts per primary viewport plus a 1280×720 startup. Chrome 159 on Windows. Desktop 1440×900 at DPR 1. Mobile 390×844 at DPR 2, 4× CPU slowdown, 150 ms latency, 200 kB/s download and 93.75 kB/s upload. The opening sequence includes Menu or mouse movement and four 350 px wheel steps each way.
- cold09.mjs traces first startup calls. sweep09.mjs scrolls all six scenes in 7.5 seconds each way without CPU throttling. skill10.mjs OUTPUT measures three About–Skills round trips per viewport and six selections each. projects7.mjs OUTPUT perf measures eight Next actions three times at each width. The latter two use 4× phone CPU. Event Timing is a lab proxy. Frame p95 describes animation callbacks. It cannot establish actual GPU presentation cadence.
- profile10.mjs samples two seconds per settled scene. The baseline was also rebuilt from a temporary local Git archive of 310f8bc. JS and CSS hashes matched the initial build. Move any temporary build outside lint discovery before checking the application. The first lint attempt detected two config roots. The diagnostic copy was relocated without changing lint settings.
- Lighthouse 13.9.1 ran from npm's temporary cache against a local Playwright Chrome instance. The default launcher timed out. The isolated baseline in before/solo supersedes a run overlapping another benchmark. No audit rules were disabled. A local text-only control scored 100 performance. The intermediate desktop trace showed a 1.61 s renderer task near first paint overlapping GPU and compositor tasks. Lighthouse classified most blocking as unattributed. Hiding individual layers in diagnostic trials did not eliminate the delay. These trials do not count toward approval.

## Opening measurements

Timings in milliseconds. Each cell gives the median and range of three runs unless noted. The last batch followed an interruption on the same Windows machine, so small differences can reflect host conditions. These are measured samples and do not establish a guaranteed change.

| Measure | PR #18 | Phase 10 |
| --- | ---: | ---: |
| Mobile LCP | 1892 (1780–2444) | 1864 (1572–1880) |
| Desktop LCP | 456 (404–3780) | 268 (244–2232) |
| Mobile opening p95 | 18.1 (14.5–18.3) | 21.5 (18.9–26.8) |
| Desktop opening p95 | 6.3 (6.2–6.3) | 17.7 (15.8–18.3) |
| Menu interaction | 144 (120–152) | 88 (80–128) |
| CLS across sampled openings | 0 | 0 |
| Visible WebGL context call, single trace | 2327 | 432 |
| Desktop continuous sweep forward / reverse | 6.4 / 6.3 | 14.5 / 13.3 |
| Phone continuous sweep forward / reverse | 6.3 / 6.3 | 14.2 / 14.0 |

Mobile LCP passed all final opening samples. Frame timing worsened in these samples. The first phone opening exceeded 25 ms. The continuous desktop baseline skipped Skills in the sampled frames. All four final sweeps observed every scene in order. The isolated instrumented cold run also observed all six but recorded 32.9 ms p95 and a 1090 ms individual gap. The smaller visible context call excludes time spent warming the driver in the worker. It does not mean the whole graphics startup took 432 ms.

### Lighthouse

| Profile | Performance | Accessibility | Best Practices | SEO | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop before | 66 | 100 | 96 | 100 | 1360 ms |
| Desktop after | 67 | 100 | 100 | 100 | 1120 ms |
| Mobile before | 65 | 100 | 96 | 100 | 6650 ms |
| Mobile after | 66 | 100 | 100 | 100 | 4660 ms |

Performance remains below 95 desktop and 90 mobile. The longest unattributed tasks in the latest reports were 1169 ms and 4454 ms respectively. Lighthouse simulated LCP was 0.3 s desktop and 1.0 s mobile. Keep that protocol separate from the network-throttled browser runs above.

### Interaction and frame diagnostics

The About–Skills protocol ran three times per viewport. Desktop callback p95 was 6.3/6.2/14.2 ms. Mobile callback p95 was 25.9/19.3/20.6 ms. The separate mobile full-screen draw interval p95 was 31.1/31.5/32.5 ms. The draw statistic includes intentionally paced cloud work and does not represent browser callback cadence. All 36 skill actions completed. The largest observed event duration was 168 ms on mobile, 64 ms on desktop. The observer threshold was 16 ms. A zero in raw event arrays means no qualifying entry was recorded.

The first project tap trace showed scroll completion just before pointer input and a 240–280 ms interaction. Click handlers used 33 ms in both traces. The remaining time included input delay and presentation work. Layout isolation, avoiding height animation and sampling scroll geometry once per controller update reduced measured first tap durations to 184/128 ms in two instrumented samples. This is a combined change, not attribution to any single rule.

The build adds a 0.15 kB local worker and increases the gzipped entry script from 87.16 to 87.54 kB. Gzipped CSS is unchanged at 11.08 kB. No extra runtime libraries were added.

| Project benchmark | Before | Final |
| --- | ---: | ---: |
| Switches within 200 ms | 45/48 | 47/48 |
| Worst desktop action | 256 ms | 200 ms |
| First mobile taps | 208 / 224 / 200 ms | 208 / 144 / 184 ms |
| Worst phone entry or reverse p95 | 24.7 ms | 20.0 ms |

The uninstrumented final project batch still contained one 208 ms mobile first tap. Keep it open. The 200 ms desktop sample has no margin. The timing checks cover activation, not the duration of the editorial fade.

### Resource audit

| Settled scene | GL calls/s before → after | Renderer task ms/s before → after |
| --- | ---: | ---: |
| Home | 83 → 42 | 118 → 56 |
| About | 54 → 53 | 97 → 74 |
| Skills | 19 → 19 | 72 → 60 |
| Projects | 18 → 19 | 54 → 48 |
| Experience | 19 → 19 | 52 → 54 |
| Contact | 18 → 19 | 53 → 54 |

The largest saving was idle Home. Later scene workload was broadly unchanged. The first six-cycle probe retained Playwright element handles and showed three additional nodes per cycle on both builds. The follow-up uses locator assertions and requests garbage collection between cycles. A short stable sample cannot exclude long-session leaks.

With the element handles removed, ten final on/off cycles kept DOM node count at 1494 and listener count at 249. Each settled enabled sample showed one canvas and no remaining preparation worker. Post-collection JS heap increased from 3292 to 3530 KiB. The check validates bounded DOM and listener counts during this run. Further heap profiling would be needed to explain longer-term trends.

## Verification and open work

- Production build, lint, privacy, 50 unit and 32 Chromium browser tests passed. Five archived source hashes matched. No timeouts, prior pixel checks or CI configuration were relaxed. Added coverage for static fallback, cancellation during preparation and focus when changing a slide from a link.
- An intermediate resource-constrained run missed the 5 s reverse nebula check at discovery.spec.ts line 31 while other browser checks were active. Final isolated stress passed 12/12 on two logical CPUs with two workers, six each for the original discovery sequence and the navigation sequence. A separate forced stop at 3700 px recovered once to Home. A wheel signal preserved 3700 px without correction. No hosted Actions run verified this local diff.
- The focused browser matrix passed at 1440, 390 and 320 CSS px on Chromium 159, Firefox 159 and Playwright WebKit 27.2. It covered the skip link, project keys, mobile disclosure, touch, Escape, keyboard skills, preference changes and scene navigation. Firefox required an unsandboxed local browser launch. Only Chromium ran the complete regression suite.
- Confirmed WebGL, context loss to Canvas2D, unavailable graphics APIs, static markup, motion off and no-worker WebGL without the parallel extension. Both forward and reverse nebula pixel checks passed without the extension.
- The WCAG 2.2 AA review used axe tags for WCAG 2.0/2.1/2.2 A and AA where applicable, keyboard traversal, overflow and target bounds at 1440×900, 1280×720, 768×1024, 390×844, 320×640 and 320×256. No automated violations, fully obscured tab stops, horizontal overflow or visible controls under 24×24 were reported in the sampled states. Keyboard review covered 39 tab stops on desktop and 34 at the smaller widths. Axe flagged colour contrast for manual verification. The separate pixel probes sampled 140 states across six scenes, including 64 project positions, using 4.5:1 for normal text and 3:1 for large text. No sampled failures. These checks do not certify complete WCAG conformance or every animated frame.
- Physical phones, actual Safari, field INP, assistive-technology user testing and field performance remain unverified. Playwright WebKit on Windows is not Safari. The 320 px reflow check does not replace physical-device or browser zoom acceptance.

## Final refinement · 19 December 2026

### Why the saved Lighthouse scores were 67 and 66

The original JSON gives the following component scores. Each cell lists the metric and its score out of 100. Times are milliseconds. Lighthouse simulates timing from the trace. The observed first contentful paints in those runs were 2187 and 2140 ms.

| Metric | Weight | Desktop | Mobile |
| --- | ---: | ---: | ---: |
| First contentful paint | 10% | 277 / 100 | 1005 / 100 |
| Largest contentful paint | 25% | 277 / 100 | 1005 / 100 |
| Total blocking time | 30% | 1118 / 3 | 4658 / 0 |
| Cumulative layout shift | 25% | 0 / 100 | 0 / 100 |
| Speed Index | 10% | 1949 / 64 | 5155 / 61 |

Blocking time cost about 29–30 points and slow visual completion cost another four. Faster downloads alone have little scoring headroom. The longest tasks in the older reports were unattributed. Fresh traces separate two issues.

1. In refine/base/desktop1, Chrome spent 1058 ms in a renderer task overlapping a 1028 ms graphics task. A lazy-image diagnostic isolated an 849 ms load callback at index-DDVCjtHD.js line 179, column 18674. The compiled function gets a 2D context and draws a framework SVG. Its task used about 5 ms of thread CPU. Native lazy loading alone still requested that SVG at 682 ms. This is a wait during the canvas preparation path. The trace does not isolate an individual driver call.
2. A separate 1465 ms desktop renderer task consumed about 0.4 ms of thread CPU. A 1598 ms mobile task used about 0.2 ms. Both spanned first paint while the GPU process was busy. A local text control scored 100/100. The same portfolio markup and styles with scripts removed for diagnosis scored 68/68, with 1602/6668 ms simulated blocking. The static page alone can reproduce the stall. That rules out an explanation based solely on React or the WebGL worker. The mobile production trace also shows driver preparation taking about 2 s on the worker, which can compete for graphics resources.

### Changes and alternatives

- Keep all local SVGs and the existing one-time rasterization. A single observer starts canvas work within 600 px of Skills. The original images stay available during preparation and without Canvas2D. The hook disconnects and cancels pending load listeners on teardown. Browsers without IntersectionObserver prepare immediately. A percentage margin started too early in the reduced-motion test. The new regression checks both the initial state and preparation before selection. The previous direct-link pixel test remains.
- Skip the transient motion controller when the server preference differs from the browser. Measure hero displacement only for a scrolled page. Include the atlas in initial offscreen layout deferral. Direct fragment navigation still bypasses deferral. Isolate the temporary CSS light layer for composition while motion is enabled. The live shader and static artwork definitions are unchanged.
- Calculate shared pointer offsets and time factors once per frame. Keep the original particle math, draw pacing and quality limits. Memoize the project contents independently of the active article so changing slides need only switch visibility and controls. Preserve focus transfer, predecoding and history behavior.
- A cold CSS probe measured first paint at 3288 ms with the full static page, 1612 ms with the light omitted, 2964 ms with its layer isolated and 3844 ms without blur. Each probe is a single diagnostic sample. The production build retains the light and blur. A separate prototype used transparent browser captures of the CSS light. It scored 69/80 but required 200886 or 65552 extra bytes, depended on a new image request and scaled fixed-resolution artwork. Mobile simulated LCP rose to 2264 ms. No raster substitute ships. Neither controls nor prototypes count as acceptance runs.

### Reproduction

Copy the local refine/tools harnesses to node_modules/.cosmos-tools and run them from the repository root with that path prefix. Keep a production dist in each comparison directory. Run node lhrefine.mjs DIRECTORY 2 against each build, then run the original isolated09, skill10 and projects7 protocols serially, passing perf to projects7. The refine-prefixed harness copies allow BUILD_DIR to point at the archived dist. Lighthouse uses the installed Chrome channel, a fresh browser per audit, and its standard mobile and desktop presets in desktop/mobile/mobile/desktop order. The application has no audit-specific behavior. The local controls, trial and raster directories are diagnostics only.

### Matched production measurements

Times are milliseconds. The benchmark scripts ran one at a time against the two archived builds. These samples show the range on this Windows host. They cannot prove that the patch alone caused a difference. Both builds used the same local Chrome 159 installation with an NVIDIA laptop GPU and integrated Intel graphics available.

| Lighthouse profile | Performance | Simulated blocking | Speed Index | Simulated FCP and LCP | Observed FCP |
| --- | --- | --- | --- | --- | --- |
| Desktop saved build | 63 / 72 | 1905 / 716 | 2881 / 1522 | 321 / 258 | 3199 / 1797 |
| Desktop refinement | 66 / 64 | 1590 / 2029 | 2225 / 2593 | 259 / 274 | 2152 / 2469 |
| Mobile saved build | 64 / 64 | 6816 / 6935 | 6389 / 6559 | 1018 / 1048 | 2536 / 2568 |
| Mobile refinement | 68 / 68 | 3917 / 3555 | 4489 / 4321 | 940 / 941 | 1883 / 1827 |

Accessibility, Best Practices and SEO were 100 in all eight audits. CLS was zero. The mobile score rose four points in the matched runs. Desktop showed no consistent improvement. Both remain below the 95/90 goals. The longest renderer FunctionCall across the four traces per build fell from 1052 to 132 ms. The refined desktop still waited 1621/2067 ms across first paint, using 0.29 ms of thread CPU in each task. The mobile waits were 859/802 ms. Worker evaluation still took 2095/2442 ms desktop and 1234/1298 ms mobile. Scheduling on another thread does not eliminate driver contention.

| Browser benchmark | Saved build | Refinement |
| --- | --- | --- |
| 390 px LCP | 2248 / 1808 / 2148 | 1912 / 1848 / 1840 |
| 1440 px LCP | 3620 / 328 / 364 | 3764 / 264 / 224 |
| Mobile opening frame p95 | 18.8 / 20.4 / 19.8 | 18.2 / 18.7 / 18.1 |
| Desktop opening frame p95 | 14.5 / 14.5 / 14.3 | 6.3 / 6.3 / 6.3 |
| Mobile Menu duration | 144 / 192 / 120 | 128 / 152 / 128 |
| About–Skills mobile callback p95 | 36.7 / 29.4 / 30.8 | 24.6 / 29.4 / 18.3 |
| About–Skills desktop callback p95 | 12.2 / 6.3 / 6.3 | 14.4 / 14.4 / 6.4 |
| Mobile cloud pass interval p95 | 88.5 / 48.5 / 56 | 31.4 / 36.3 / 24.5 |
| Largest skill event across 36 actions | 240 | 184 |

The three throttled mobile openings met the LCP and frame targets. Desktop cold LCP remained slow. One mobile transition still exceeded 25 ms. The callback interval measures browser frame opportunities. The separate cloud pass interval includes intentionally paced submissions. All 36 refined skill selections were within the 200 ms lab threshold. The largest Frameworks tap was 128 ms. Opening CLS was zero, and the 390 and 1440 px probes found no overflow or automated accessibility violations.

| Carousel | Saved build | Refinement |
| --- | --- | --- |
| Switches within 200 ms | 44/48 | 46/48 |
| Mobile first taps | 136 / 232 / 224 | 192 / 224 / 152 |
| Peak desktop duration | 232 | 216 |
| Mobile entry frame p95 | 24.3 / 26.2 / 24.6 | 16.2 / 21.4 / 17.4 |
| Mobile reverse frame p95 | 18.3 / 35.3 / 30.3 | 20.9 / 20.6 / 18.0 |
| Desktop entry frame p95 | 14.5 / 14.5 / 14.5 | 691 / 6.6 / 8.9 |

The first mobile Driver Audit tap in run two reached 224 ms. Selecting IT Asset Management in desktop run one took 216 ms. This batch improved on the immediate comparison but missed the earlier review's 47/48. The 691 ms cold desktop outlier belongs to entry from a fresh Skills deep link before any switch. It is separate from the event durations. All recorded results remain in the evidence directory.

Continuous six-scene sweeps saw all scenes in order. Desktop p95 was 20.8/14 ms forward/reverse. Mobile was 14.1/14.5 ms. In a separate cold desktop probe p95 was 14.5 ms, but one gap reached 1881 ms. The visible context call took 995 ms. Three subsequent program queries took about 51, 383 and 258 ms. Parallel compilation being available does not guarantee stall-free queries. The earlier single 432 ms context measurement is not a bound.

### Regression evidence

The timed build in refine/final used the new one-shot observer. Three existing unit tests caught exceptions during observer construction or setup. A direct Chromium reproduction on that build confirmed that rejected observation could unmount the hero and header. Both prefetch paths now use observeApproach. On failure, Skills prepares immediately and Projects retains ordinary image loading. A new test failed against the earlier build and passed after the guard. The checked directory holds verification of the guarded build. Its normal observer margins and triggers are the same as the timed build's.

- All 50 unit tests, lint and 34 Chromium cases passed on the guarded revision. A separate rejected-observer probe retained the header and hero. Focused Chromium 159, Firefox 159 and Playwright WebKit 27.2 checks passed at 1440, 390 and 320 px.
- On the timed build, 12 two-CPU stress checks passed, including the reverse-nebula and immediate underline assertions. The no-worker and no-parallel path passed both nebula checks. Interrupted Home arrival corrected once and manual interruption stayed at 3700 px. Ten motion toggles kept 1494 DOM nodes, 249 listeners, one enabled canvas and no surviving preparation worker. Collected heap grew from 3267 to 3508 KiB. This is a short observation.
- The six-width keyboard and axe check reported no obscured tab stops, undersized visible controls, overflow or automated violations. All five archived Grazing hashes matched. The review gallery contains 30 captures across five sizes. The two builds share the same CSS and shaders.
- The 140 sampled contrast states passed, including 64 project positions. Production build and privacy checks passed. SHA-256 comparison matched all 25 production files to the build exercised by the 34 browser tests. No dependencies, approved shader code, navigation assertions or timeouts changed in this refinement.

### Final guarded build audits

Two further Lighthouse audits per profile used the same production JS and CSS hashes with no run warnings. The second pair ran after a session break. Compare the matched batch above separately. All four scored 100 for accessibility, Best Practices and SEO with zero CLS.

| Profile | Performance | Blocking time | Speed Index | Simulated FCP and LCP | Observed FCP |
| --- | --- | --- | --- | --- | --- |
| Desktop | 77 / 100 | 503 / 0 | 1444 / 610 | 250 / 228 | 1588 / 464 |
| Mobile | 73 / 69 | 1687 / 3418 | 3068 / 4083 | 872 / 1044 | 1419 / 1787 |

The 100 desktop sample also had just 17 ms of driver worker evaluation versus 1646 ms in the other desktop audit. This is consistent with variable driver readiness. A single high score cannot establish the desktop goal. Both mobile results miss 90. The comparison page links every report and trace. See refine/checked for the final audit, regression and build logs.

### Cold entry and stopping point · 20 December follow-up

A diagnostic repeated the unmodified 2.4 s entry sequence in a fresh browser per trial with API timing enabled. The saved build recorded 20.6 and 6.2 ms p95 and the refinement recorded 39.8 and 801.6 ms. Even the 20.6 ms run had a 990 ms gap. The protocol begins after the field has a scene and a fixed 1200 ms pause. A scene value does not guarantee the deep link has landed or the first GPU frame has appeared. In the slower refinement trial the sweep began at 2473 ms, Skills first appeared at 3232 ms and WebGL became visible at 5302 ms. The first context request took 530 ms. A shader completion query took 772 ms in an 802 ms frame. The timing is sensitive to the overlap of startup and input. The test and its original misses are unchanged.

A separate diagnostic on the guarded build tried a GPU fence and a zero-wait poll after submitting links. The two fenced entries recorded 91 and 8.4 ms p95, with a 458 ms shader query even after the fence signaled. Unmodified controls in that probe recorded 14.1 and 1460.5 ms p95. The latter included an 834 ms context call and a separate 1461 ms gap before it. The probe also caught a 400 ms SVG draw on a direct Skills load. The fence did not reliably remove the wait, so it remains outside the application. See entry.log and fence.log in refine. These instrumented trials diagnose stalls separately from the standard benchmark.

Keep the current artwork and stop here for owner review. Further isolating the visible WebGL context would require moving the renderer and its lifecycle into a worker, with new input synchronization, context loss and browser fallback paths. A raster opening adds transfer and sacrifices scaling. Neither route has demonstrated enough benefit for this scope. Do not delay interaction, reduce effects or change readiness criteria to make the targets pass. The remaining cold waits, transition misses and carousel exceptions are open. Physical devices, real Safari, field INP, assisted user testing and hosted CI remain unverified.
