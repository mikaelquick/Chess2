---
name: deployment
description: Chess2 lives at github.com/mikaelquick/Chess2 and is published with GitHub Pages for sharing with friends
metadata:
  type: reference
---

- Repo: https://github.com/mikaelquick/Chess2 (public), branch `main`.
- Published via GitHub Pages from `main` / root: https://mikaelquick.github.io/Chess2/
- Static site, no build step. Script/style tags in index.html carry `?v=N` – bump N when changing JS/CSS so browsers don't serve stale cached files.

**Why:** User wants to share the game with friends.
**How to apply:** Push to main to redeploy; remember the cache-busting version bump. Related: [[game-design]].
