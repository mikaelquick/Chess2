# Chess2

Text-free web chess game vs. the computer (10x10 board, new pieces). Static site: `index.html`, `engine.js` (rules + AI, also runs in a Web Worker), `game.js` (UI/animations), `pieces.js` (SVG art), `sound.js` (WebAudio), `style.css`. Published with GitHub Pages from `main`.

## Memory

All project memory lives in the committed `memory/` folder – **not** in the local `~/.claude/projects/.../memory/` directory.

- At the start of a session, read `memory/MEMORY.md` and the memory files relevant to the task.
- Save new memories as files in `memory/` (one fact per file, with frontmatter) and add a one-line pointer in `memory/MEMORY.md`.
- Commit memory changes together with the related work.
- On this machine `.claude/settings.local.json` sets `autoMemoryDirectory` to this folder so auto memory reads and writes here. On a new machine, create that file with the absolute path to your clone's `memory/` folder.

## Conventions

- Answer the user in Swedish.
- When changing JS/CSS, bump the `?v=N` query on the script/style tags in `index.html` so browsers don't serve stale files.
