# COSMOS v2.0.0 · release readiness

**20 December 2026 · Ready for owner review. Publication pending.**

The local candidate passed the release checks below. It still needs owner acceptance, an authorized hosted preview and a production decision. No new commit, push, merge, deployment, tag or GitHub release was made. The current public site predates these changes.

## Candidate identity

- GitHub confirmed [PR #19](https://github.com/pauljohnsuela64-prog/Personal-Portfolio/pull/19) merged at `1444c54059eee60d2a4b322574a274d0c63a7b9b`. Both the clean starting branch `feat/cosmos-phase-11` and local `origin/main` pointed there. The hosted verify check succeeded for that merge. The uncommitted candidate has no hosted check result.
- Version 2.0.0 is prepared in the package and both root lockfile entries. No dependency versions changed. The [release notes](../CHANGELOG.md) remain unreleased.
- The only change under `src/` clarifies why Help Desk shows a cropped dashboard. The sharing image now declares its JPEG type and actual width and height. Existing alt text is retained. There are no changes to motion, styling, navigation, public assets, test expectations, CI or Vercel settings.

## Roadmap audit

The original PolPol COSMOS roadmap and design and motion briefs define the scope. Later owner selections determine the shipped artwork and interaction details. Historical decisions and approvals are recorded in [progress](cosmos-progress.md).

| Phase | Evidence and disposition |
| --- | --- |
| 00 · Baseline | The approved inventory and audit are recorded at 184fd8d. The current personal profile, career data and sharing portrait are unchanged since v1.0.0. |
| 01 · Art direction | The owner chose portrait-free Grazing after the lab comparisons. The [approved archive](cosmos/phase-01/grazing/README.md) is unchanged. Five checksums matched. |
| 02 · Structure | Six semantic sections are present before hydration. Native anchors, skip navigation, dark first paint, user-off and reduced-motion behavior passed. |
| 03 · Rendering | One controller coordinates the seeded field, adaptive quality and graphics lifecycle. WebGL2, context loss, Canvas2D, missing graphics APIs, stalled preparation and no-worker/no-parallel fallback cases passed. |
| 04 · Home | The approved Grazing artwork and controls were visible at desktop and phone sizes. Scroll and return were recorded. |
| 05 · About | Discovery appears and clears on reverse. The clipped pixel assertion and the no-parallel path both passed. |
| 06 · Skills | All 30 entries in six groups matched source. Keyboard, pointer and touch, SVG fallback, rejected observation and preselection pixel coverage passed. |
| 07 · Projects | All eight direct URLs selected the expected case study and decoded its image. Filter, swipe, wrap, focus recovery, failed-image fallback and scripting-disabled list passed. |
| 08 · Experience and Contact | Timeline, two internship records, degree in progress, résumé availability and GitHub call to action matched the approved content. The responsive horizon was reviewed. |
| 09 · Transitions | All scenes were reached in both directions at five sizes. Immediate underline selection, user interruption and restored anchors passed. The interrupted Home probe corrected once and respected manual interruption. |
| 10 · Hardening | Accessibility, privacy and browser checks were repeated. The accepted performance exceptions below remain open. No optimization experiments were repeated. |
| 11 · Release | Version, documentation, repeatable smoke checks, local build, review evidence and [rollback procedure](deployment.md) are prepared. Real-device review, authorized preview and publication remain gated. |

## Content and privacy

The built page was compared with the approved profile, career, skills and project records. It identifies Paul John A. Suela as an aspiring developer and fourth-year BSIT student at ICCT Colleges Foundation Inc., Cainta Campus. March 2027 is the expected graduation date. The timeline retains Basic Hauling & Logistic Inc. IT Department duties and October 2026 completion, and the Antipolo City Government – PESO first internship. The AI assistance disclosure and ChatGPT and OpenAI Codex descriptions are present. This verifies consistency with the owner’s records. It does not independently authenticate employment or education.

Each row below passed deep linking, image decoding, alt text, caption, description, feature, technology and limitation checks. The [source and screenshot ledger](project-evidence.md) covers provenance. All eight image files matched the originals in public and the responses from the existing production origin.

| Project URL parameter | Project | Link and screenshot review |
| --- | --- | --- |
| company-erp | Company Operations ERP | Public GitHub · fictional demo dashboard |
| driver-audit | Driver Audit Management System | Public GitHub · online development capture with fictional records |
| it-assets | IT Asset Management System | Public GitHub · aggregate counts, no unverified demo link |
| help-desk | IT Help Desk Ticketing System | Public GitHub · totals and toolbar crop excludes ticket and account details |
| polpol-ai | PolPol AI | Private source, no source URL · fictional garden-club chat with illustrative reply |
| bitemenu | BiteMenu | Public GitHub and [demo](https://pauljohnsuela64-prog.github.io/BiteMenu/) · local landing screen |
| fortress-defense | Fortress Defense | Public GitHub and [demo](https://fortress-defense-phi.vercel.app/) · woodland game capture |
| monster-hatchery | Monster Hatchery | Public GitHub · fresh local game session |

GitHub metadata confirmed seven public repositories. Those links, both demos and the [contact profile](https://github.com/pauljohnsuela64-prog) returned HTTP 200 on 20 December. Reachability does not establish full functionality of third-party apps. The local interaction sample made zero outside resource requests. No private repository URL, email, telephone action, résumé link or PDF was exposed. The original résumé stays private. Image property inspection found no GPS or camera EXIF records in the ten shipped raster images. Human review of visible content remains important.

## Verification record

The existing installation used Windows, Node 24.17.0 and npm 11.13.0. No packages were added. Run the [README checks](../README.md#verify-a-candidate) from a clean checkout to reproduce the core gate.

| Check | Result |
| --- | --- |
| Production build and privacy | TypeScript, Vite and prerender passed. 87.63 kB gzip entry JS, 11.09 kB gzip CSS. Production scan passed. |
| Quality | Installed dependency tree and lint passed. 50 unit tests passed. |
| Chromium regression | 34/34 passed. The default runner needed its remaining local preview process stopped during shutdown after the workers exited. An independent two-worker run completed cleanly, 34/34. |
| Browser matrix | Chromium 159, Firefox 159 and Playwright WebKit 27.2 passed focused keyboard, menu, touch, preference, project and scene checks at 1440, 390 and 320 CSS px. Only Chromium ran the complete suite. |
| Accessibility | Six viewport checks at 1440×900, 1280×720, 768×1024, 390×844, 320×640 and 320×256. No detected axe violations, fully obscured tab stops, undersized controls or horizontal overflow. Keyboard checks traversed 39 stops on desktop and 34 at smaller widths. |
| Contrast | Axe left color contrast for manual evaluation. Separate pixel checks found zero failures across 28 Home/About states, 12 Skills, 64 Projects and 36 Experience/Contact states. Thresholds were 4.5:1 for normal text and 3:1 for large text. This sample does not certify WCAG conformance across animated frames. |
| Smoke | Both automatic local preview and explicit loopback origin passed. All five configured headers, metadata, contact boundaries, anchors, assets, deep links and wrap were checked. |
| Visual evidence | The local gallery holds 30 captures covering six scenes at 1440×900, 1280×720, 768×1024, 390×844 and 320×700. Silent desktop and phone recordings cover both directions. The workspace handoff locates the files outside Git. |

The final documentation edit removed two unused utility selectors from generated CSS, reducing it by 42 bytes. The JavaScript bytes and all image files stayed identical. The HTML changed only in the generated entry filenames. Neither selector appears on application elements.

## Search, sharing and hosting

The built document has English language and UTF-8 declarations, a single identity heading, a descriptive title, description, viewport, SVG favicon and crawlable robots file. The canonical and Open Graph URL point to [the production root](https://personal-portfolio-two-alpha-99.vercel.app/). Case study queries share that canonical. Open Graph and Twitter summary data use the approved 800 × 1000 JPEG and portrait alt text. The local sharing illustration uses the actual metadata. External crawler caching and cropping remain unverified.

Read-only Vercel inspection showed an existing Ready deployment on the production alias. Its five response headers matched the repository policy. The portrait matched byte for byte and the icon and crawler text matched after line-ending normalization. The current alias served a different entry script from the candidate. No candidate deployment was created. Vercel uses Node 26.x, while CI uses Node 24. Verify the hosted runtime, response headers, asset identity and sharing preview at the deployment gate.

## Accepted performance exceptions

These are [Phase 10 lab results](cosmos-phase-10.md), carried forward for review. They are not measurements of a new deployment.

- Mobile opening LCP peaked at 1.912 s, opening frame p95 at 18.7 ms and CLS at zero. The first desktop LCP reached 3.764 s.
- A mobile About–Skills sweep reached 29.4 ms p95. Cold desktop Projects entry reached 691 ms p95. Driver initialization and shader readiness still cause occasional long waits.
- All 36 skill actions met 200 ms. Two of 48 carousel switches took 216 and 224 ms. Field INP remains unknown.
- Guarded-build Lighthouse performance was 77 and 100 desktop, 73 and 69 mobile. This does not establish consistent 95/90 performance. Keep the prior intermittent CI timing history visible even though the current local assertions passed.
- Physical phones, real Safari, assistive-technology user testing and field data were unavailable. Windows WebKit and narrow browser viewports cover only part of that risk.

## Manual acceptance checklist

Record the reviewer, date, browser, device, candidate commit and outcome for every check. Leave untested items open. Record an explicit owner decision for any deferred check.

### Owner review before publication

- [ ] Confirm the student status, expected graduation, both internships and duties, AI disclosure and GitHub-only contact. Confirm there is no résumé download or private source link.
- [ ] Review the eight original screenshots at full size, especially the Help Desk crop, fictional chat and audit records. Confirm project claims and the two available demos.
- [ ] Review Home → About → Skills → Projects → Experience → Contact and back. Check sharp artwork, readable overlays, smooth reversal and the navigation underline after interruption.
- [ ] Tab from the skip link, open and dismiss Menu, select a skill and use carousel arrows from a project link. Confirm focus remains visible, labels are announced and no control traps focus.
- [ ] Test system reduced motion and Motion off across reload. Disable JavaScript and confirm readable sections and all eight case studies.
- [ ] On physical iOS Safari and Android Chrome, test rotation, pinch zoom, swipes versus vertical scroll, sticky navigation and slow first load. Check desktop Safari and 200%/400% browser zoom. Test a screen reader where available.
- [ ] Accept or defer each performance and device exception explicitly. Confirm publication scope and who may initiate rollback.

### After separate preview and deployment approvals

- [ ] Confirm the approved commit, clean install, Node 26 preview build, CI results and rollback target. Run the [hosted smoke sequence](deployment.md#read-only-smoke-checks) and review the correct preview.
- [ ] Check a copied project URL and refresh, external links, response headers, browser console, favicon and sharing card. Confirm no protected or private data appears.
- [ ] Obtain production approval before an action that can move the alias. Verify the deployed revision and repeat the smoke checks on production.
- [ ] Log launch results. Obtain separate approval for the tag and GitHub release after production acceptance.
