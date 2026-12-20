---
name: user-preferences
description: How the user likes to work – Swedish, no background music, visual options first, commit memory at session end
metadata:
  type: feedback
---

- User writes in Swedish; answer in Swedish.
- **No background music** – user found it unpleasant (removed 2026-12-20). Sound effects are fine.
- For new visual elements, show a few rendered options side by side before building ("it all depends on how it looks on the board").
- Before ending a session, make sure `memory/` is updated and committed together with the work, then push to `main` (which redeploys GitHub Pages). User approves pushes explicitly.

**Why:** Explicit user feedback during development.
**How to apply:** Don't re-add ambient music; mock up visual alternatives first. Related: [[visual-style]].
