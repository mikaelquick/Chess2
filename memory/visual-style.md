---
name: visual-style
description: Chess2 look & feel – eerie Salad-Fingers-inspired but fully original art, no text anywhere
metadata:
  type: project
---

- The game must contain **no text** – everything is icons, pictures and animation (rule book shows move patterns on mini boards).
- Theme is *inspired by* Salad Fingers (desolate yellow-green landscape, rust, creepy-cute hand-drawn style, line boil, film grain) but uses **no characters, names or art from it** – all original.
- Opponent face depends on difficulty (faces.js): 1 = child (freckles, band-aid, gap-tooth grin), 2 = ordinary man (stubble, sweater), 3 = original hand-drawn devil (horns, curled mustache, goatee, red cape collar). All share the same expression classes. Difficulty is chosen on a start screen (#start) showing the three faces as big cards – shown on load and on new game / play again; there are no difficulty buttons in the bottom menu (changed 2026-12-21). Picking a different face morphs the opponent with a smoke puff. User asked for a classic cartoon-devil look on hard – kept original.
- User picked mirror design "A": hand mirror on a stem with a ghostly face in the glass. The glint must be rare (user found it too frequent) – now once per ~14 s, offset per piece.
- Must work on mobile (board should be as big as possible – frame padding is thin and pieces are scaled 1.18× on phones): portrait stacks face/board/controls; landscape (max-height 540px) puts face left and controls in a column right. Touch has no hover, so the first tap on a bomb move previews the blast and the second tap plays it.
- Wire crow (background) stays near the telephone pole, away from the board, and every ~9–23 s does one small random thing (walk along the wire, peck, look around, hop, turn) – user wants it alive but not distracting.
- Captures: victim shakes/crumbles into rust flakes and a ghost floats up; bomb explosions have flash, sparks, smoke, big shake and persistent scorch marks.

**Why:** User asked for Salad Fingers theme; we keep it original to avoid copying someone else's IP.
**How to apply:** New pieces/effects should match pieces.js style (viewBox 100, 3px dark outline, bone-white vs rust palettes). Related: [[game-design]].
