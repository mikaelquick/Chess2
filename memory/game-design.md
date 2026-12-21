---
name: game-design
description: Chess2 design decisions – 10x10 board, removed queen+knight, new pieces crow/bomb/mirror, king-capture win
metadata:
  type: project
---

Chess2 is a text-free web chess game vs. the computer. Design decisions agreed with the user (2026-12-20):

- 10x10 board. Queen removed; knight later replaced by the mirror (crow already fills the "jumper" role).
- Back rank: Rook, Mirror, Bishop, Crow, Bomb, King, Crow, Bishop, Mirror, Rook.
- New pieces: **Crow** (leaps exactly 2 or 3 squares in 8 directions), **Rust bomb** (1 step any dir or 2 straight; explodes when capturing OR captured, chain-reacts, kings immune), **Mirror** (1 step any dir, or swaps with any own piece within 3 squares; not with another mirror; a pawn may not land on row 0/9 via swap).
- **Scarecrow** (added 2026-12-21, type 9): replaces every other pawn (cols b,d,f,h,j). Moves 1 straight forward/back, never captures. Enemy pieces may not move to the 8 squares around it (the scarecrow's own square can still be captured; explosions ignore it; mirror swaps may not land a piece there). Board shows the zone as hatched squares when you select a piece. Looks: design "B" – sack on a pole, ragged clothes, dark hat with feather.
- Open balance question (2026-12-21): kings can hide next to an own scarecrow, so AI-vs-AI games got defensive (no result in 200 plies). Possible tweaks offered to the user if it feels slow: the zone doesn't protect kings, or only the squares in front are scared.
- Win by capturing the king (no check/mate logic). Draw after 120 quiet plies or only kings left.
- Pawn promotion choices: crow, rook, bomb, bishop, mirror.

**Why:** User wanted "Chess 2" with new pieces, one old piece removed, bigger board, and a fun game.
**How to apply:** Keep rule changes in sync across engine.js (rules/AI), game.js (UI/animation) and the rule book cards. Related: [[visual-style]], [[user-preferences]].
