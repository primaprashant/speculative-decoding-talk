# Project guidelines

Apply these guidelines in every agent session.

- **Keep it simple.** This is a small project with zero users and no one depending on it. Build the simplest solution for the current scope. Avoid enterprise architecture, speculative abstractions, complicated setup, and exhaustive edge-case handling. Accept minor edge-case gaps when they meaningfully simplify the code or design.
- **Delegate when useful.** Use sub-agents for suitable, separable work, especially research, web searches, and builds or checks with noisy output. Ask for concise findings and relevant file references so the main agent preserves context for larger tasks. Skip delegation when coordination would cost more than it saves.
- **Ask for human decisions.** Use the available question tool when meaningful trade-offs, preferences, or unclear scope need human input. Ask as often as needed, in small batches, including during implementation. Resolve routine details independently; do not invent unnecessary decisions for the user.
- **Be concise.** Keep responses, docs, comments, specs, plans, plan updates, and verification notes short, direct, and free of jargon. Include only what helps someone understand, decide, implement, or verify. Avoid repetition and unnecessary documents.
- **Design with intent.** Never join UI items with separator characters (`·`, `•`, `—`, `|`); they read as careless, generated design. Use layout instead: alignment, spacing, columns or separate lines. Never mark status (failed, partial, ok) with colored dots or similar markers.
- **Make the project easy for agents to navigate.** Use clear names, logical grouping, and reasonably short files and functions. Follow progressive disclosure: keep entry-point docs brief and link to focused details that agents can read when needed. Make relevant code and documentation easy to find without loading everything into context.

## This project

Slides for the PyCon Mini Tokyo 2026 talk "Speculative Decoding in 100 Lines of Python", built with Astro, Tailwind and React islands. One file per slide in `src/slides/`.

- [docs/talk/](docs/talk/README.md): the talk brief, what goes on each slide and why; build slides from this
- [docs/slides.md](docs/slides.md): running the deck, adding slides, steps, code, interactive visuals
- [docs/design.md](docs/design.md): design tokens and rules; read before any visual change
- [code/](code/README.md): the Python implementation the talk shows, a uv project. `speculative.py` is the plain file whose line count the title promises; `speculative_annotated.py` is the same code with comments

Run the dev server in the background with `npx astro dev --background` (manage it with `astro dev stop`, `status` and `logs`).

Work and commit directly on `main`. Don't create branches.

`drafts/` is git-ignored and holds unaccepted drafts (speaker notes, the original brief). Don't build from it, and ignore the speaker notes entirely: don't check or update them.
