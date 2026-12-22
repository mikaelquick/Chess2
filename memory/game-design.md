---
name: game-design
description: Chess2 design decisions – 8x8 board (was 10x10), removed queen+knight, new pieces crow/bomb/mirror/scarecrow, king-capture win
metadata:
  type: project
---

Chess2 is a text-free web chess game vs. the computer. Design decisions agreed with the user (2026-12-20):

- Board is **8x8** since 2026-12-22 (was 10x10; pieces were too small on phones). Size lives in `SZ` in engine.js; game.js/CSS read it (`--n`). Queen removed; knight replaced by the mirror.
- Back rank: Rook, Crow, Bishop, Bomb, King, Bishop, Crow, Rook. Pawn row: Pawn, Scarecrow, Mirror, Pawn, Pawn, Mirror, Scarecrow, Pawn (new pieces moved into the pawn row so no piece type disappeared).
- New pieces: **Crow** (leaps exactly 2 squares in 8 directions, over anything – simplified 2026-12-22 from "2 or 3" because it was hard to read as an opponent), **Rust bomb** (1 step any dir or 2 straight; explodes when capturing OR captured, chain-reacts, kings immune), **Mirror** (1 step any dir, or swaps with any own piece within 3 squares; not with another mirror; a pawn may not land on row 0/9 via swap).
- **Scarecrow** (added 2026-12-21, type 9): moves AND captures 1 step straight (forward/back/sideways – changed 2026-12-22, it used to only move forward/back and never capture). Enemy pieces may not move to the 8 squares around it, except to capture a king (kings can't hide by a scarecrow) (the scarecrow's own square can still be captured; explosions ignore it; mirror swaps may not land a piece there). Board shows the zone as hatched squares when you select a piece. Looks: design "B" – sack on a pole, ragged clothes, dark hat with feather.
- Balance (2026-12-22): the zone no longer protects kings. AI-vs-AI at level 2 still draws ~half the games, but the same happens with no zone at all – it's the weak AI failing to finish, not the scarecrow.
- Win by capturing the king (no check/mate logic). Draw after 120 quiet plies or only kings left.
- Pawn promotion choices: crow, rook, bomb, bishop, mirror.

**Why:** User wanted "Chess 2" with new pieces, one old piece removed, bigger board, and a fun game.
**How to apply:** Keep rule changes in sync across engine.js (rules/AI), game.js (UI/animation) and the rule book cards. Related: [[visual-style]], [[user-preferences]].
