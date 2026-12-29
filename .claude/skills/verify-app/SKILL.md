---
name: verify-app
description: Drive the running app in a real browser with playwright-cli and prove a change works the way a user meets it. Use before calling any UI or API change done.
---

# Verify the app

Run from the repo root. Aim for under a minute.

## 1. Is it up?

```sh
curl -sf localhost:3000/api/health
```

`{"status":"ok"}` means both servers work. If not, start `bun dev` in the background and try again. Leave a server you did not start running.

## 2. Drive it

```sh
p() { playwright-cli -s=verify-app "$@"; }
p open http://localhost:3000
p snapshot
```

Define `p` in every shell call. Click and type with refs from the snapshot or locators like `"getByRole('button', { name: 'Search' })"`. A failed command prints `### Error` and the chain carries on, so read every step.

Do the main thing a user would do, then one thing that goes wrong: no results, or bad input.

## 3. Look

```sh
out=verify-evidence/$(date +%H%M%S); mkdir -p $out
p screenshot --filename=$out/after.png
p console error
```

Open the screenshot and check it shows what you claim. Fix anything that looks off. Console errors must be zero.

## 4. Finish

`p close`. Then say in a line or two what you did and saw, including anything you did not check.
