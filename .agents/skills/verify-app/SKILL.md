---
name: verify-app
description: Drive the running app in a real browser with playwright-cli and prove a change works the way a user meets it. Use before calling any UI or API change done.
---

# Verify the app

Run from the repo root. Aim for under a minute.

```sh
.agents/skills/verify-app/verify.sh start
```

Ready when it prints `ready:`. It uses the app if `bun dev` is already running, and starts it if not. Run `doctor` when something looks off.

## Drive it

```sh
p() { playwright-cli -s=verify-app "$@"; }
p snapshot
p click "getByRole('button', { name: 'Search' })"
```

Define `p` in every shell call. A failed command prints `### Error` and the rest carries on, so read every step.

Do the main thing a user would do and take a shot. Then do one thing that goes wrong, such as no results or bad input.

## Prove it

```sh
.agents/skills/verify-app/verify.sh shot <name>
```

It saves desktop and mobile screenshots, and fails on console errors or sideways scrolling. Open both screenshots and check they show what you claim. Fix anything that looks off.

## Finish

```sh
.agents/skills/verify-app/verify.sh stop
```

It closes only what `start` opened. Say in a line or two what you did and saw, including anything you did not check.
