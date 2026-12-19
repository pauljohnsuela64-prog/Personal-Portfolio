# COSMOS · Personal Portfolio

[Portfolio](https://personal-portfolio-two-alpha-99.vercel.app/) · [Release readiness](docs/cosmos-phase-11.md) · [Deployment and rollback](docs/deployment.md) · [Release notes](CHANGELOG.md)

Paul John A. Suela’s portfolio is a single page with six connected scenes. Follow the scroll from the Grazing black hole to the planetary sunrise, or jump straight to any section. The site presents AI-assisted work and learning experience. Technologies listed reflect tools used on projects.

**v2.0.0 is prepared for owner review.** The public URL may serve an earlier build. A version in the manifest does not establish a production release.

## Run locally

Use Node.js 24 LTS to match GitHub Actions. The package also permits Node 22.12+ on the 22.x line and Node 24 or later. No account, API key or environment file is required.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. On Windows use `npm.cmd` if PowerShell blocks `npm.ps1`. Use a clean checkout for `npm ci` because it replaces installed packages.

## Explore the portfolio

| Section | What to try |
| --- | --- |
| Home | Use the skip link or section navigation. Switch motion off and reload. |
| About | Scroll through the nebula in both directions. Read the career interests and internship summary. |
| Skills | Hover, focus or tap one of six constellations. Use arrow keys to explore the groups and Enter or Space to select. |
| Projects | Filter eight case studies. Use Previous, Next, indicators, arrow keys or a horizontal swipe. [Open Company Operations ERP](https://personal-portfolio-two-alpha-99.vercel.app/?project=company-erp#projects). |
| Experience | Review two internships, education and résumé availability. |
| Contact | Visit the public GitHub profile or return to the top. |

The page honors system reduced motion. The Motion button saves a local preference. Native anchors and prerendered text keep the sections accessible without the graphics engine. When scripting is disabled, the projects appear as a list.

## Verify a candidate

Install the Playwright Chromium browser if it is missing. In a fresh environment run `npx playwright install chromium` once. Then run the following from the repository root.

```sh
npm test
npm run lint
npm run build
npm run check:privacy
npm run test:e2e
npm run smoke
(cd docs/cosmos/phase-01/grazing && sha256sum -c SHA256SUMS)
```

Use Git Bash for the checksum command on Windows. `npm run test:watch` runs Vitest interactively. `npm run preview` serves the static build for manual review. The browser suite manages its own server on port 4177. The smoke check starts a separate loopback preview by default. For a hosted build, pass an existing public origin as described in the [runbook](docs/deployment.md).

## Where changes belong

| Location | Responsibility |
| --- | --- |
| `src/App.tsx`, `src/components/`, `src/styles/` | Semantic React layout, keyboard and touch controls, responsive styling and static artwork |
| `src/content/` | Profile, career, skills, project evidence and navigation labels |
| `src/motion/` | Scene positions, one motion controller, adaptive quality, seeded particles, shaders, Canvas2D and static fallback |
| `src/hooks/` | Motion preference, active section state and scroll reveals |
| `vite.config.ts`, `scripts/prerender.mjs` | Generate page metadata and static HTML before React hydrates it |
| `public/` | Approved screenshots, sharing portrait, technology marks, favicon and crawler instructions |
| `e2e/`, `src/**/*.test.*` | Playwright user journeys and Vitest component and motion tests |
| `vercel.json`, `.github/workflows/` | Response headers and read-only CI verification |

Check [project evidence](docs/project-evidence.md) and [skill mark attribution](docs/cosmos/skill-marks.md) before changing an asset. Keep the [approved Grazing archive](docs/cosmos/phase-01/grazing/README.md) unchanged. The procedural hero uses no portrait. The approved portrait remains the social image.

## Content and privacy

- Keep the degree in progress until the owner confirms graduation. Update the career record first. Review the profile, metadata, visible text and tests together.
- GitHub is the public contact channel. Seven projects have public source links and two have live demos. PolPol AI has a fictional example and no source link.
- Keep private records, raw screenshots, credentials and the original résumé out of Git and `public/`. The public résumé setting is null. The privacy scan rejects PDFs. A future download needs separately approved sanitization and an explicit policy and test review.
- Only `dist/` belongs on the static host. The scan checks names, file types, PDF signatures and selected private patterns. Also inspect visible pixels and image metadata manually.

See [progress](docs/cosmos-progress.md), the [Phase 10 measurements](docs/cosmos-phase-10.md) and the [Phase 11 owner checklist](docs/cosmos-phase-11.md#manual-acceptance-checklist). Earlier portrait-era setup and benchmark history remain in the [pre-release README](https://github.com/pauljohnsuela64-prog/Personal-Portfolio/blob/1444c54059eee60d2a4b322574a274d0c63a7b9b/README.md).
