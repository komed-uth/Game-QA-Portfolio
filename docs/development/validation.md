# Validation and publishing

## Authorization and action scope

Use the latest explicit owner instruction for the action it names. Record authorization with its date, source, and separate decisions for implementation/testing, branch push/PR, merge/issue closure, and deployment. Keep content review or release requirements in their own field. An older hold remains historical and is superseded only for the action a later instruction addresses; a readiness label, approved specification, or issue state does not grant additional authority.

Use this compact status block when a ticket or validation record contains a hold or separately authorized actions:

> **Authorization status as of YYYY-MM-DD**
> - **Source:** owner instruction or tracker comment
> - **Implementation and tests:** authorized, held, or completed
> - **Branch push and PR:** authorized, held, or completed
> - **Merge and issue closure:** authorized, held, or completed
> - **Deployment:** authorized, held, or an explained automatic consequence
> - **Separate content or release requirements:** requirement and tracker link
> - **Supersedes:** earlier decision and only the action scope changed

The #76 history is an example of scoped supersession: the issue body recorded an earlier implementation hold; on 2026-10-12 a later owner instruction authorized implementation, tests, push, and PR #80, and a separate later instruction authorized merging PR #80 and closing #76. The merge's existing Pages-publishing consequence had been stated. Those instructions did not erase the separate biography-content requirement tracked in [#77](https://github.com/komed-uth/Game-QA-Portfolio/issues/77). See the dated [implementation authorization](https://github.com/komed-uth/Game-QA-Portfolio/issues/76#issuecomment-6118472294) and [merge authorization](https://github.com/komed-uth/Game-QA-Portfolio/issues/76#issuecomment-6119349340); the issues remain the source for current status.

## Implementation, review, and publishing order

1. Read the current tracker state and repository guidance, then run the workstation preflight before exploration. Use the existing bounded tool-discovery procedure.
2. Implement the authorized scope and run focused checks against the affected behavior.
3. Pin the fixed comparison point and review the committed task diff against its originating issue or specification.
4. Resolve review findings, then rerun the affected focused checks.
5. Run the required complete validation once against final relevant source: build, overlay checks, preview checks, runner checks, and the full browser suite. A running or interrupted run is not a pass; require the final input-stability result.
6. Consolidate acceptance evidence and dated status notes before publication. Evidence should identify the tested commit and input fingerprint. A later documentation-only change may refer to the completed run only when the validated inputs are confirmed byte-for-byte unchanged.
7. Stage explicit task files, run the diff-whitespace guardrail, and publish only after it and final source-stability checks pass. Do not repeat the full browser suite solely for documentation changes excluded from the input fingerprint.

## Skills and legacy links

After building current source, run `node scripts/check-browser.mjs --skills-only` for the rendered Skills and ticket #77 content checks. It uses the existing preview, diagnostics, and recorded-run workflow and is also included in `npm run check:browser`. It checks the exact owner-approved capabilities/tools copy and section order (QA capabilities, then Tools); absent Interests and development, workflow, draft labels and Skills coverage; absence of the removed planned coverage on Portfolio, Skills, About me, legacy and fallback routes; normal separation after the Regulus Skills evidence link; direct links, reload, back/forward, the legacy `#/about` redirect, title/active navigation, all four capability/tool evidence links, Android report and PIX inspection, keyboard navigation, skip link, page-change scroll, and eleven narrow/wide layouts. It retains 1366px and 360px Skills screenshots in `.scratch/issue77-visuals/` and captures the Regulus-to-next-showcase transition in `.scratch/issue88-visuals/` for visual review. Coverage screenshots are no longer captured.

The Android-report and PIX evidence links focus and reveal the corresponding Skills evidence row; no new evidence viewer is introduced. **Authorization snapshot (2026-10-12):** the owner authorized implementation, testing, push, and PR for #77 and confirmed Project Regulus as the planned coverage's project. That instruction did not include merge or deployment. See [#77](https://github.com/komed-uth/Game-QA-Portfolio/issues/77) and [#88](https://github.com/komed-uth/Game-QA-Portfolio/issues/88) for current tracker state and superseding scope. The issue-77 validation file records historical acceptance and review evidence; #88 supersedes planned-coverage retention and placement, with current implementation evidence in the issue-88 validation file.

## Rendered portfolio checks

From the repository root:

```sh
npm ci
npx playwright install chromium
npm run build
npm run check:overlays
npm run check:preview
npm run check:browser
```

The preview check runs the overlay-data parser tests and holds a port open and verifies that startup rejects it without probing the existing server. The browser command starts an isolated Vite production preview on a port allocated by the operating system, runs the visitor-facing checks, and closes its browser and preview on success or failure. Readiness requires the spawned Vite process's own listening confirmation; another server on that port cannot satisfy it. Each owned preview exposes its confirmed URL to the runner; independent check runs can coexist. Build first so the checks inspect current source. Set `PORTFOLIO_URL` to check an already running preview instead. Set `BROWSER_CHANNEL=msedge` to use installed Microsoft Edge; the default is Playwright Chromium.

The pull-request workflow runs the build and these checks on Linux. It installs Chromium and its OS dependencies. The standalone scripts cover gameplay preview browsing/selection, screenshot opening/navigation, swipes, both performance images, the retained Very High report, scroll memory, dismissal, focus, 44px gallery actions, exit/reduced-motion animations and ten responsive viewports.

Gameplay photo checks verify visible 300ms ease-in/out overlap and completion in all shared galleries, complete framing without zoom, retained backdrops during delayed loading/decoding or failure, Retry and original-file access, stale decode/transition results, interrupted fade continuity, latest selection, video cancellation, active-media reselection, and modal opener restoration after an interrupted fade. Loading and transitions block photo opening; reduced motion skips fades. Gameplay checks cover both showcases at ten viewports, keyboard focus without selection, main-photo swipe direction, player identity, native touch and mouse dragging, horizontal wheel input, visible scrollbar dragging, and finite strip scrolling. All five galleries are checked for absent preview arrows and compact spacing. Headless checks retain visible scrollbars so their thumb is actually exercised. Representative empty, single-item, and long media lists are built in memory and served only to isolated test contexts; production content is unchanged.

Before browser startup, overlay readiness inspects every supplied local HTML report's embedded `meerkatData` JSON. Empty screenshot path lists print an explicit `SKIP` for real capture overlay checks; missing or malformed report data fails. Non-empty lists indicate available path data, without claiming the files exist or their interaction passed. `npm run check:overlays` runs this inspection and its parser checks without a browser. Charts, chart tooltips, toggles, documentation tabs, iframe link-focused dismissal, the original Very High HTML tab, and report layouts across eleven viewports are checked with the retained report. External documentation responses are stubbed; destination URLs and modal behavior are verified. Very High retains visit-local inspection position and resets after reload. Viewport checks are not physical-device certification.

## Synchronize history before implementation

Before editing, identify the intended remote and branch from the task and the checkout's upstream. Use that branch explicitly; it may differ from `main`. Inspect local changes, fetch the remote, and compare ancestry and patch equivalence:

```sh
git status --short --branch
git remote -v
git branch -vv
git fetch <remote>
git log --left-right --cherry-mark --oneline HEAD...<remote>/<branch>
git rev-list --left-right --count HEAD...<remote>/<branch>
```

Preserve uncommitted work before changing history. When behind with no local commits, fast-forward with `git merge --ff-only <remote>/<branch>`. When histories diverge, inspect the local-only commits and use the fetched remote history as the base, replaying only genuinely unpublished changes. `=` in the cherry-mark output identifies equivalent patches with different SHAs; retain the published commits instead of merging duplicate local copies. Preserve local commits on a backup branch before replacing their history, and preserve uncommitted files separately. Avoid hard resets and force pushes as routine synchronization.

Implementation starts only when the intended remote tip is an ancestor of `HEAD` (`git merge-base --is-ancestor <remote>/<branch> HEAD` succeeds) and all remaining local-only commits are understood as unpublished work. If fetching fails, report that synchronization is blocked before implementing.

## After connector-created commits

A connector can publish equivalent changes with different commit SHAs. Record its returned SHA, fetch the intended branch again, and verify that the published SHA is reachable from the fetched branch. Synchronize the local checkout onto that published history using the procedure above before further edits or a local push. Compare the resulting file tree with the tested source; revalidate if the content changed.

Completion requires the published SHA to be an ancestor of local `HEAD`, with only intentionally unpublished work remaining. If all task changes were published, local `HEAD` must equal the fetched branch tip. Confirm this using `git rev-parse HEAD <remote>/<branch>` and the left/right history checks above. Verify again after any later connector write.

## Publishing readiness

Fetch and repeat the history checks above immediately before publishing so intervening remote commits are included.

Stage explicit task files so unrelated local changes stay outside the commit. Before committing, run `node scripts/check-diff-whitespace.mjs --base <target-branch>` using the task's actual PR target.

- Without `--head`, the command checks the staged snapshot against the supplied base and checks unstaged tracked changes separately. Its whitespace policy is pinned regardless of local Git configuration.
- To inspect immutable commits, pass both `--base <base-sha> --head <head-sha>`. CI instead supplies PR_BASE_SHA and PR_HEAD_SHA to npm run check:whitespace after a full-history checkout.
- Missing commits or a missing merge base fail with a fetch instruction; fix added-line whitespace before committing or publishing.

Check the active account through GitHub CLI when available or the connected GitHub profile before writing remotely. The repository owner is `komed-uth`; this workstation's Git credential previously authenticated as `komeduth` and was denied write access. Use the owner-authenticated connector when Git authentication is unavailable. Credential setup belongs to the account owner; never print stored credentials.

When transplanting commits onto remote history, compare the resulting file tree with the tested source before updating the ref. Preserve the remote head using an expected-SHA check. Verify the published head and PR file list afterwards.

## Project dependency readiness

`npm run check:workstation` uses Node built-ins and can run before `npm ci`. It checks workstation executables and Git metadata access; it does not install packages or establish that a project checkout is ready to build.

Run `npm run check:project-dependencies` from the intended checkout after `npm ci`. The check requires the local Vite build/preview entry point, TypeScript compiler, and Playwright package inside that checkout's `node_modules`; packages discoverable only in a parent checkout do not count. `npm run build`, `npm run dev`, `npm start`, `npm run preview`, `npm run check:preview`, `npm run check:runner`, `npm run check:browser`, and the focused browser checks (`check:reports`, `check:report-layout`, `check:gameplay`, `check:slideshow`, `check:placeholders`, `check:photos`, and `check:evidence`) run this check before their work. The shared browser worker repeats it before importing Playwright, so direct `node scripts/check-browser.mjs ...` calls and runs using `PORTFOLIO_URL` enforce the same checkout boundary. If it fails, run `npm ci` from that checkout and retry. The check itself needs no project dependencies.

## Merge readiness

After the intended branch is pushed and its PR is open, check readiness with the actual repository, remote, and PR number:

```sh
npm run check:merge-readiness -- --repo komed-uth/Game-QA-Portfolio --remote origin --pr <number>
```

The command reads the PR's head and target branch from GitHub; it does not assume the target is `main`. It requires a clean checkout on the published PR branch at the exact published head, fetches the named target branch twice, and verifies that its fresh tip is an ancestor of the PR head. It checks the PR's `Validate pull requests` status and the latest workflow evidence artifact. That artifact must identify the complete portfolio suite and local preview, record the same PR number and head SHA, a passing terminal result, no tracked changes, and a valid input fingerprint. The pull-request workflow checks out `github.event.pull_request.head.sha` so its recorded commit identifies the code it tested.

A `READY` result prints the target tip, exact PR head, validation run, and input fingerprint. A missing, pending, failed, cancelled, unavailable, stale, or wrong-head result exits nonzero with a next action. Target advancement requires the preservation and synchronization procedure above, followed by integration and full validation of the resulting head. The command only updates the named remote-tracking ref through fetch; it does not change working files, local branch heads, credentials, configuration, published history, or merge state. Temporary workflow evidence is removed after inspection.

Readiness is not merge authorization and does not merge or deploy. When a separate owner instruction authorizes a merge, use the recorded exact head with GitHub CLI's `gh pr merge <number> --match-head-commit <head-sha>` guard. If GitHub rejects a race, fetch and inspect the current PR and target again, then rerun validation as needed; do not bypass the guard.

## Host runtime failures

This session's sandbox failed before commands and browser-control tools started, with `helper_unknown_error: setup refresh had errors`. Commands worked through approved escalated execution. Repository changes cannot repair that host startup failure; diagnose the host runtime separately. Use approved tool execution without changing sandbox protections.

Windows WinGet launchers may also fail with `ResourceUnavailable`, `No application is associated with the specified file`, or access-denied errors even when GitHub CLI and ripgrep are installed. Git fetch can fail separately because `.git/FETCH_HEAD` is protected. Run the preflight once in the intended execution context; for these host failures use approved execution, then retain the working result for the session. Actual missing tools, expired authentication and network failures need their own diagnosis. Keep credentials and permissions under the owner's control.

## Workstation preflight

Run `npm run check:workstation` from the intended checkout before exploration. It needs Node and npm but no installed project dependencies. It checks Git and ripgrep launchers, obtains only the GitHub login through `gh api user`, and verifies Git metadata write access with an empty temporary directory that it removes. It changes no history, configuration, credentials or permissions and installs nothing. A missing capability produces a nonzero exit and a pointer to the execution guidance above. Successful account access confirms identity, not repository write permission or fresh remote history; follow the synchronization and publishing steps separately.

## Bounded tool discovery

Discover matching tool names first, then read the metadata/schema for the one selected tool. Keep descriptions out of inventory output and bound the number of matches; narrow the query when it is still broad. For dynamic tool discovery, project matches to names before printing rather than printing complete tool objects. When a host startup fails with the documented sandbox error, use the approved execution fallback above.

## Searching generated reports

Report HTML contains long embedded data and minified scripts. Keep search output bounded:

```sh
rg -n --max-columns 200 --max-columns-preview 'pattern' 'public/Performance-Testing-Mobile/Full Report'
```

Read a small excerpt around a match instead of printing entire embedded lines.

## Bounded merge inspection

Inspect filenames first when incoming work includes generated HTML or image evidence:

```sh
git diff --name-status HEAD <remote>/<branch>
git diff HEAD <remote>/<branch> -- src scripts package.json .github
git merge-tree --write-tree --name-only HEAD <remote>/<branch>
```

The last command reports the candidate tree and conflict paths (exit 1 means conflicts); it creates Git objects without changing the checkout or refs. Request a text diff for a specific documentation file when needed, and inspect images visually. This keeps generated report data and image contents out of merge-inspection output.

## Focused report checks and overlay fixture

Use `npm run check:report-layout` (or `node scripts/check-browser.mjs --report-layout-only`) for quick feedback after report layout changes. Build current source first. It checks both ordered Skills rows, the exact 1196 by 735 Regulus screenshot, Portfolio project links, absence of six choices, eleven viewports including both sides of the inclusive 900px boundary, desktop/mobile reading order, complete image framing, 44px controls and overflow. It opens both local images with the keyboard and checks originals, background locking and focus restoration; it does not load the HTML report or inspect its charts, capture overlays or position memory.

Run `npm run check:reports` for report interactions and the synthetic overlay fixture using the same runner as the full suite. The runner also accepts `node scripts/check-browser.mjs --reports-only`. `npm run check:browser` remains the complete suite and is the CI default. Unknown arguments fail before preview/browser startup.

The complete and focused report suites run the quick layout check as well as interactive inspection of the retained Very High report across the viewport matrix. During layout iteration use the quick command, then run the complete suite once after the final source change. All selectors are mutually exclusive. Keep validation inputs unchanged during a run.

The synthetic fixture is routed into the existing Very High report in an isolated browser context. It supplies screenshot metadata and a clearly labeled SVG image, then exercises the real chart's middle-click image gesture, image loading, report-owned close/backdrop, portfolio modal retention, and iframe Escape. Its output explicitly identifies fixture coverage. Original HTML reports and capture evidence are unchanged; real capture certification still needs populated screenshot paths and their actual image files.

In complete/report runs, readiness inspects the local supplied report data, including when `PORTFOLIO_URL` selects an external preview. It does not attest to the data or assets on that remote site.

## Workstation GitHub CLI

GitHub CLI is installed persistently through WinGet for this Windows user (`GitHub.cli`, user scope). WinGet manages its `gh` alias and user PATH entry. Fresh shells use `gh` directly; an already-running desktop app may need reopening to inherit the updated PATH. Existing keyring authentication is reused. Check identity with `gh api user --jq .login` without exposing credentials.

## Focused gameplay checks

Run `npm run check:gameplay` (or `node scripts/check-browser.mjs --gameplay-only`) for both gameplay showcases and the temporary empty/single/long portfolio lists. Gameplay checks exercise the ten-viewport matrix in normal and reduced motion, including rapid focus/selection and pointer interruption of scrolling. The complete suite remains the CI default. Focus selectors are mutually exclusive; invalid combinations fail before preview/browser startup.

For a smaller affected scope after building current source:

| Command | Direct selector | Scope |
| --- | --- | --- |
| `npm run check:video` | `--video-only` | Existing controlled YouTube completion and transition checks. This fixture does not certify live provider availability. |
| `npm run check:gameplay-layout` | `--gameplay-layout-only` | Shared gameplay layout assertions, responsive framing, absent caption/slideshow actions and usable remaining action targets. |
| `npm run check:gallery-keyboard` | `--gallery-keyboard-only` | Existing showcase resize and keyboard scenario: visible focus, preview traversal, modal focus return and selection continuity. |

Direct selectors use `node scripts/check-browser.mjs <selector>`. They share the complete suite's assertions, preview ownership/cleanup, failure artifacts, input fingerprints and terminal summaries. Their output names the selected scope; a focused pass is not complete portfolio validation. Existing complete-suite groups, including Skills and About me, remain required. Follow the implementation/review/publishing order above: affected focused checks first, fixed-point review next, then complete validation against stable inputs.

Native-touch preparation uses `scripts/browser/native-scroll.mjs` at actual native-scroll callers. It bounds settling and ends native scrolling through a verified noninteractive region while asserting no dialog opened. The scenario still performs its own separate activation and real-dialog assertion. Diagnose touch failures with the short rendered reproduction described in the [#27 evidence](../evidence/issue-27/validation.md); extra delay alone is not a fix.

## Current-head CI observation

Use the read-only observer for an opened or updated PR. On Windows, use the direct entrypoint for named options:

```sh
node scripts/observe-ci.mjs --repo komed-uth/Game-QA-Portfolio --remote origin --pr <number>
node scripts/observe-ci.mjs --repo komed-uth/Game-QA-Portfolio --remote origin --pr <number> --watch --timeout-seconds 1800 --interval-seconds 15
```

`npm run check:ci` exposes the same command; the direct invocation avoids the previously observed loss of named options through npm. One-shot inspection is the default. The optional watch is finite and emits observed run/attempt, job and step changes rather than unchanged full tables. It prints the Actions URL immediately, retains unknown progress as unknown and never invents percentages from elapsed time. Failure reporting includes available failing steps, a bounded log excerpt and artifact links; unavailable API/log details are explicit limitations.

Follow publication until terminal success or an explicit unsuccessful/unresolved result. A PR-head change invalidates the old observation. Missing validation, earlier attempts, cancellation, failure, timeout and interruption cannot pass. On verified terminal CI success, the observer invokes the existing `scripts/check-merge-readiness.mjs` entrypoint; only its exact-head complete-evidence and fresh-target result establishes readiness. A green workflow alone does not establish readiness. Fix a reported failure before publishing a new head, then observe that head independently.

Observation does not retry/cancel workflows, merge, close issues or deploy. Preserve separate owner authorization for remote actions. This is an operator-invoked command, not a scheduled CI-watch service. Richer scenario checkpoints remain owned by #86/#110, command diagnostics by #119, and Pages gating/Windows navigation by #85.

## Workstation search tooling

Ripgrep is installed persistently through WinGet for this Windows user (`BurntSushi.ripgrep.MSVC`, user scope). Fresh shells use `rg` through WinGet’s managed alias and user PATH. An already-running desktop app may need reopening to inherit the updated PATH. Verify with `rg --version`.

## Gameplay photo progression

Regulus the Advent and Father, Son & Holy Guns advance fully displayed photos after five seconds. All six project showcases omit slideshow controls entirely under #125, including hover/focus actions and tab stops. Each video visit requests muted playback from the beginning through the official YouTube IFrame API on the privacy-enhanced embed; natural completion advances once, or waits until every temporary suspension reason clears. Replay and manual selection cancel deferred completion. Loading, failure, hover, keyboard focus, dragging, offscreen/hidden state and modal inspection suspend progression. Resumption gives photos a fresh full interval and never restarts selected video. Reduced motion keeps progression manual and cancels active progression when enabled during a visit. That suspension remains latched for the mounted visit even if the preference is later disabled; manual photo transitions remain immediate while reduced motion is enabled. Image-only placeholder showcases retain 6.5-second dwell and their existing interface. Video has no timer-based skip. Mixed-media changes wait for playback or decoded photos, then use the shared 300ms overlap. Blocked autoplay reveals native Play; eight seconds after the latest video selection or Retry, a usable player is revealed or an error with Retry appears. Outgoing videos keep playing through their visible fade and are released afterwards.

The complete and focused gameplay suites include rendered slideshow checks with Playwright's paused browser clock; readiness polling advances render frames while dwell assertions use controlled time. They exercise both photo sequences, manual interval reset, active reselection, independent timers, slow loading beyond one dwell, failure/Retry, combined hover/focus and visibility reasons, pointer release outside the gallery, native touch panning through pointer cancellation until actual finger release, offscreen/resumption, native modal close, reduced motion, and route reset. Hidden-tab event handling uses controlled document visibility in the rendered browser; it is not physical background-tab/device certification. Existing checks retain real mouse/touch browsing, scrollbar dragging, ten responsive viewports, photo fades, and representative list fixtures. Third-party autoplay remains subject to the browser/provider.

## Focused photo and evidence checks

Run `npm run check:photos` for the manual photo lifecycle in both gameplay showcases. Run `npm run check:evidence` for image/report evidence inspection and its interaction checks. These use `--photos-only` and `--evidence-only` in the same runner as the complete suite; selectors remain mutually exclusive. `npm run check:browser` remains the CI default.

## Browser-run diagnostics

Every check prints START, then checks input stability before reporting PASS/FAIL with elapsed time. Failed checks save `trace.zip`, `failure.json`, and a viewport `screenshot.png` beneath a unique `.scratch/browser-checks/<check>-.../` directory before the runner closes its browser context. Diagnostics include the named check and assertion scenario, page URL, focused element, selected gameplay media, photo phase/readiness and load dimensions, DOM hover/focus, document visibility, viewport/scroll position, and gallery bounds/intersection. These are observable browser snapshots, not internal timer or suspension-state probes. Screenshot or page-state collection failures are recorded in the JSON while the original assertion and trace are preserved. Successful traces are discarded. The runner and temporary mobile/fixture contexts share failure capture through `withBrowserContext`. The saved trace and page diagnostics come from the innermost failing context before it closes; propagated errors keep that evidence. Artifact-write failures are reported while preserving the original assertion.

Open a saved trace with `npx playwright show-trace <path-to-trace.zip>`. The PR workflow uploads run summaries/logs and any browser failure evidence with seven-day retention, including successful runs. Both `.scratch/browser-runs/` and `.scratch/browser-checks/` are Git-ignored.

Report checks emit PROGRESS checkpoints with elapsed time and current viewport/report/opener context. These identify work in progress, not passing assertions. Failure JSON records the last checkpoint plus the observable selected quality, output/opener names, modal title and iframe source. Other checks retain their existing diagnostics. Input-stability validation still controls the final PASS/FAIL result.

Every browser command prints `RUN EVIDENCE` with a unique `.scratch/browser-runs/run-.../` directory. `output.log` preserves streamed standard output and errors. `progress.jsonl` appends snapshots as the worker reports progress; each complete line is a JSON checkpoint. On completion, `summary.json` is created atomically. Both record the selected suite/checks, starting commit and tracked-change flag, a fingerprint of the validation inputs, check durations/results, and status. The commit identifies history; the fingerprint also identifies uncommitted source and built inputs. External preview runs fingerprint local inputs only.

`passed` requires every selected check and the final input-stability gate to succeed. `failed`, `obsolete`, `interrupted`, and `incomplete` are unsuccessful outcomes. A `running` checkpoint without final completion is unfinished evidence, including after forced termination; individual check passes do not establish a suite pass. Read `summary.json` after a terminal/session interruption; when it is absent, inspect the last complete JSON line in `progress.jsonl`, ignoring any partial final line. Normal interruption requests worker cleanup; abrupt termination may leave only its last checkpoint. Append-only progress avoids replacing a file while a Windows reader has it open.

`npm run check:runner` verifies selector routing, invalid arguments before startup, real Playwright trace capture, failure cleanup, edit detection, persisted subprocess results/interruption and repeatable report generation. It also checks gallery action targets in the rendered production portfolio while photo/video changes add or remove controls, and verifies that zero-sized and undersized visible actions still fail. Build current source before running the runner checks; CI runs them after building and installing Chromium.

Generated public report copies use LF endings through `.gitattributes` and report synchronization, so CRLF original checkouts do not create mixed-ending build output. Synchronization skips copies whose output already matches. Original report files are read without modification. Repeated builds should leave generated tracked copies clean.

The same command also verifies report progress isolation and diagnostics, missing-tool preflight behavior, and full-page screenshot clipping below the current viewport.

## Visual-region captures

Reuse `scripts/browser/capture-region.mjs` for visual evidence. `captureRegion(page, { selectors, path })` waits for fonts, measures the union of the requested regions in document coordinates, and uses full-page clipping so content outside the current viewport is captured. Missing or zero-area regions fail clearly. The helper creates the output directory and leaves browser, context, preview and page cleanup with the caller. Capture a freshly built source and wait for any relevant images or animations before calling it.

For a temporary capture script in `.scratch/`, follow the existing cleanup pattern:

```js
import { chromium } from 'playwright';
import { startPreview } from '../scripts/browser/preview-server.mjs';
import { withBrowserContext } from '../scripts/browser/run-browser-check.mjs';
import { captureRegion } from '../scripts/browser/capture-region.mjs';

const server = await startPreview();
let browser;
try {
  browser = await chromium.launch({ headless: true });
  await withBrowserContext(browser, { viewport: { width: 390, height: 845 } }, async context => {
    const page = await context.newPage();
    await page.goto(server.url);
    await captureRegion(page, {
      selectors: ['#android-reports', '#pix-capture'],
      path: '.scratch/report-phone.png',
    });
  });
} finally {
  try { await browser?.close(); } finally { server.kill(); }
}
```

Use the same helper for before/after builds; baseline construction remains specific to the ticket. The automated regression checks an offscreen union and invalid regions without starting a production preview.

## Validation input stability

The runner fingerprints source, check scripts, public evidence, the production build, report originals and relevant package/build configuration before loading checks, and compares their contents before each check result and after the run. Changed, added, removed or renamed inputs produce OBSOLETE with the affected paths and a rebuild/rerun instruction. An obsolete assertion remains available as the error cause; an obsolete check emits neither its ordinary PASS nor FAIL, and obsolete runs never print the final portfolio PASS.

Diagnostics, dependencies and documentation are excluded. This is a comparison of starting and ending file contents: timestamp-only changes and edits restored to identical bytes are not detected. Build current source before checking it, and keep validation inputs unchanged until the run completes. With `PORTFOLIO_URL`, this still checks local input stability rather than attesting to remote site contents.

## Focused slideshow checks

Run `npm run check:slideshow` (or `node scripts/check-browser.mjs --slideshow-only`) for slideshow progression and inspection safeguards in both gameplay showcases, including its native-touch scenario. This selects only the slideshow check; it does not build the longer-list fixtures or run the photo, responsive browsing, or report suites. Build current source first. The full `npm run check:browser` suite remains the CI gate, and all focus selectors are mutually exclusive.

## Placeholder project showcases

Run `npm run check:placeholders` for the Invictus: Lost Soul, The Collectors, and MeowMoney image-only showcases. This check is also included in the complete and focused gameplay suites. It verifies placeholder fields, all fifteen local designed panels (five per project), thumbnail selection and browsing, modal wrapping/synchronization/focus, selection, modal, and slideshow independence across all three new galleries, plus existing gallery/report selection independence, keyboard and native touch interactions, vertical page scrolling, and eleven responsive viewports in both motion modes, including 899, 900, and 901px. It uses the published paused-clock readiness utilities for the 6.5-second slideshow, inspection suspension, manual reset, live reduced motion, delayed loading, failure, and Retry checks.

The existing video-and-image regression scenarios remain scoped to Regulus and Father, Son & Holy Guns; image-only behavior has its own rendered-homepage check. SVG label checks confirm project and mock text in the served panels, alongside decoded images and complete framing. Review representative main-image/modal renders for visual acceptance. Mock panels do not certify gameplay evidence, and native-touch browser checks are not physical-device certification. No website deployment is part of tickets #58 or #59.

## Video completion checks

The complete and focused gameplay suites include a controlled YouTube provider boundary in the rendered production portfolio. It checks both repeating sequences, API origin/privacy configuration, muted playback requests, no skip for incomplete/paused/buffering/blocked/error states, hover/focus/touch/visibility/offscreen deferral, replay before and after callbacks, manual override, manual reduced-motion selection/replay, teardown-generated completion, route reset and player independence. The controlled player boundary also verifies both video/photo overlap directions, playback/decode readiness, manual Play, exact eight-second usable/unavailable fallbacks, failure/Retry, interrupted fades, stale events and cleanup in desktop/mobile motion modes. A hung API request is bounded and Retry fetches again. This fixture verifies application behavior; it does not certify provider playback.

After building, run `node scripts/browser/check-youtube-live.mjs` to check both actual embeds. It uses the official player methods to seek near the end, observes genuine completion during keyboard inspection, replays from the beginning, clears inspection without replacing replay, and observes a later eligible completion advance to the first photo. It writes `.scratch/real-video-evidence.json` and exits nonzero if either embed fails those checks. This is an explicit network-dependent verification, outside deterministic CI; provider availability and autoplay remain subject to the browser/YouTube.

## Focused About me checks

After building, run `node scripts/check-browser.mjs --about-me-only` for the exact #77 approved biography, absence of drafts/gaming anecdote/optional assets, LinkedIn activation, direct/reload/history navigation, legacy QA approach redirect, skip link, keyboard focus, scroll reset, and eleven responsive widths. This check also runs in the complete suite. It saves full-page 390px and 1366px captures under `.scratch/issue77-visuals/` for visual review. LinkedIn is intercepted at the external boundary to verify the destination and new-tab activation without relying on provider availability.

All page copy, projects, media references, shared evidence and site content are editable in `src/data.ts`. Biography copy uses `aboutMePage`; the shared contact destination uses `siteContent.contact.destination`. `npm run check:content-workflow` exercises edits to this single file through validation, builds, live updates and rendered pages. Each run edits its own disposable copy. See [content workflow safeguards](#content-workflow-safeguards). Browser checks compare rendered wording with the owner-approved issue copy; they do not independently certify personal experience or grant deployment permission.

## Slideshow control removal

Under [#125](https://github.com/komed-uth/Game-QA-Portfolio/issues/125), `check:slideshow` verifies all six project showcases have no slideshow action (including hidden accessible controls), no added tab stop, and only the normal 12px preview-strip gap. It covers initial video/photo presentation, hover, keyboard focus, desktop/tablet/phone widths, and native touch selection in both motion modes. Normal motion retains five-second video-showcase photo dwell and 6.5-second image-only dwell; reduced motion remains manual. The existing photo/video, inspection, overlapping-suspension, responsive and empty/single/long-list checks remain in the complete suite.

## Content workflow safeguards

Run `npm run check:canonical` for a browser-free comparison with [the reviewed expectations](../../scripts/approved-content.mjs). The complete browser run also checks those fields before launching Chromium. Review any mismatch against approved copy before manually updating the expectations. Never regenerate them from production data. For a separate source directory, use `node scripts/check-canonical.mjs --definitions "path with spaces"`. Keep using `validate:content` for intentional editing variants.

`npm run check:content-workflow` captures current inputs, including local edits, and copies dependencies into a unique ignored workspace. The focused Node scripts for content recovery, project, Skills and layout editing use the same isolation. The worker acquires its own exclusive `.writer` file. Nested stages share that worker. Successful runs verify original content bytes in the copy, recheck source stability and remove the copy. Build the actual checkout separately before rendered acceptance. Run `npm run check:gameplay-fixtures` for the same empty, single-item and long-list check that starts the complete suite.

Find fixture output, summary and available browser failure captures in the printed `.scratch/content-runs/run-*` directory. A running summary is unfinished. For an obsolete result, inspect changed paths and rerun from stable inputs. After interruption, use the recorded workspace path and its `.writer` PID to confirm all owned processes have stopped. Preserve failure evidence, then discard only that run’s disposable fixture directory. Never copy its files back to the owner checkout or remove a live writer’s lock.

For a recorded command, use `node scripts/record-command.mjs build node path/to/npm-cli.js run build` with the installed npm CLI path. Pass an executable and separate arguments. Preview and runner package commands already retain full TAP output and JSON summaries in `.scratch/commands/`. Check terminal status and the child exit code before starting dependent stages. No secret arguments or credentials belong in test logs.

For a mechanical edit use `node scripts/safe-text.mjs --file target --before match.txt --after replacement.txt`. Supply UTF-8 files and one exact match. The replacement adopts the target’s LF or CRLF convention. The helper verifies a sibling temporary file and rechecks the source before rename. It cannot lock out an external editor racing the final rename. Prefer structured definitions for content variants. For separately authorized PR edits, `updateBody` in `scripts/pr-body.mjs` reads a JSON string, submits a UTF-8 body file and verifies GitHub’s returned text.
