# COSMOS deployment and rollback

**Release candidate v2.0.0 · owner approval required.** This is a runbook. No preview, promotion, rollback, tag or GitHub release is authorized by preparing it.

## Existing production configuration

The Vercel project `personal-portfolio` serves [the canonical origin](https://personal-portfolio-two-alpha-99.vercel.app/). Read-only inspection on 20 December 2026 found the following settings.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework and root | Vite, repository root |
| Install | `npm ci` |
| Build | `npm run build && npm run check:privacy` |
| Static output | `dist` |
| Node.js | 26.x on Vercel, 24.x in GitHub Actions and local verification |
| Application secrets | None required |

The manifest permits both runtimes. Verify the actual Node 26 build in the owner-approved preview. Keep production settings unchanged during review. The HTML is prerendered at build time. All six anchors and the project query use the root document, so no route rewrite is needed.

**Treat a push as a potential deployment.** Git integration can build a preview from a branch and a merge into the production branch can immediately route production traffic. Confirm Git integration and automatic domain assignment before authorizing either action. See [Vercel environments](https://vercel.com/docs/deployments/environments) and [deployment promotion](https://vercel.com/docs/deployments/promoting-a-deployment).

## Before any publication

1. Review the [acceptance checklist](cosmos-phase-11.md#manual-acceptance-checklist). Agree on the accepted risks, tested commit, deployment owner and rollback authority. Confirm the version is 2.0.0 in the package and both root lock entries.
2. From a clean checkout, run the [local verification commands](../README.md#verify-a-candidate). Inspect the build output and public assets. Only the intended Git files should be present. Keep personal records, local evidence, tooling state and credentials off the host.
3. Record the **current** production deployment URL, source commit if available, alias, time and successful smoke results in a private release log. Recheck the dashboard immediately before rollout. A moving production alias or a Git tag alone cannot identify the rollback target.
4. Get explicit authorization before committing, pushing or creating a hosted preview. Use the existing Git integration and free project. Never upload this working directory with local-only records. No new service, dependency, token or paid setting is needed.

## Preview and production

1. After preview authorization, verify that the preview belongs to the approved branch and exact commit. Check the build log for Node version, lockfile install, successful type checking, prerendering and privacy scan. Confirm the candidate’s GitHub checks on the same commit. A green earlier merge is insufficient.
2. Run the smoke check below against the approved preview. Confirm all assets, scripts and the worker load from that origin. The canonical and social URLs must still reference production. A preview may be access-protected or deliberately excluded from indexing. Keep those protections intact. If authentication blocks the public smoke script, perform the preview checklist in an authorized browser and record the automated gap.
3. Complete the manual checks. Obtain separate owner approval for the production change before merging to `main` or promoting a deployment. Use only the chosen deployment path. Check whether Vercel has already assigned the alias before taking another action.
4. Verify the new production deployment and source revision in the dashboard. Run the public smoke check immediately, then revisit the site in a fresh browser. Confirm production is indexable, the canonical is correct, the HTTP response does not request noindex, and the social image is publicly readable.
5. Record results, exceptions and the deployment URL. Only after separate owner approval, prepare the annotated `v2.0.0` tag at the verified production commit and a GitHub release using the [release notes](../CHANGELOG.md). Check for an existing tag or release first. Do not move an existing tag.

## Read-only smoke checks

Run from the repository root with the locked dependencies and Playwright Chromium installed. The local command uses the existing `dist/` and starts and closes a loopback preview. It performs no build or deployment.

```sh
npm run smoke
```

For an existing public deployment, pass its bare HTTPS origin. Replace the example preview hostname with the actual approved origin. Do not pass tokens, credentials, paths, query strings or bypass parameters.

```sh
npm run smoke -- https://example-preview.vercel.app
npm run smoke -- https://personal-portfolio-two-alpha-99.vercel.app
```

The script checks the five configured response headers, prerendered sections, title, description, canonical, social metadata, decoded portrait, favicon, robots file, contact and private-source boundaries. It opens all eight project deep links, decodes their images and checks wrapping. It does not send messages or follow external profile and demo links. Check those independently. An old deployment may fail candidate-specific metadata checks. Compare it to its own recorded baseline.

## Rollback and recovery

- Stop rollout for a blank page, broken navigation or deep links, missing critical assets, exposed private data, a blocked application script, failed production checks or an unapproved build. Preserve the failed deployment identifier and diagnostic evidence without copying sensitive data.
- With rollback authorization, open the correct Vercel project, choose **Instant Rollback**, verify the eligible previous production deployment against the recorded target and confirm. On Hobby the eligible target is the immediately preceding deployment. If unavailable, pause and obtain approval for a reviewed corrective change or redeployment of the verified good revision. Avoid history rewrites. See [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback).
- Confirm the production alias points to the intended deployment. Repeat its smoke checks, links, contact, screenshots, navigation, response headers and privacy checks. For any disclosure, separately contain access to exposed deployment URLs and address cached copies. Routing traffic back cannot revoke previously exposed data.
- Document the incident and reconcile the source branch with a reviewed fix. Rollback disables automatic production domain assignment. Verify the fix on a preview and obtain approval before promoting it and restoring normal assignment. Recheck production and record the new rollback target.
