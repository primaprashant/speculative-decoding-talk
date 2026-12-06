# Implementation plan: slide deck setup

Goal: an Astro site that builds to a plain slideshow (arrow keys, full-screen Chrome tab) with a small design system and five placeholder slides. Real content comes later. Delete this file once the setup is done.

## Stack

| Piece | Choice | Why |
| --- | --- | --- |
| Framework | Astro 7, static output | One file per slide, plain HTML out |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | Fast layout in markup; tokens live in one CSS file |
| Interactive visuals | React 19 islands + Motion (`motion/react`) | Stateful step-by-step animations |
| Code | Astro `<Code />` (Shiki) + `@shikijs/transformers` | Build-time highlighting, line highlight |
| 3D | Three.js, not installed now | Add only when a slide needs it; most token visuals read better as SVG/DOM |
| Package manager | npm | Already installed, nothing extra |

Node 24 is installed and meets Astro 7's requirement.

## File layout

```
src/
  pages/index.astro       # globs src/slides/*.astro in filename order, renders them in Deck
  layouts/Deck.astro      # html shell, fonts, 16:9 stage, progress bar, loads deck.ts
  scripts/deck.ts         # keys, steps, URL hash, stage scaling
  components/
    Slide.astro           # one slide frame; `layout` prop: title | statement | content
    Code.astro            # Shiki wrapper: theme, font size, highlighted lines
  slides/
    01-title.astro
    02-statement.astro
    03-list.astro
    04-code.astro
    05-visual.astro
  visuals/
    useStep.ts            # React hook: { active, step } for the slide it sits in
    TokenDemo.tsx         # placeholder island to prove steps + animation work
  styles/
    global.css            # @font-face, @theme tokens, base styles
    code.css              # syntax token colors
public/fonts/             # Charter (4 files) + Commit Mono (2 files), copied from ~/git_repos/my-ssg/static/fonts
docs/
  design.md               # design system rules (tokens, type, do/don't)
  slides.md               # how to add a slide, steps, visuals
```

Add one line to `AGENTS.md` pointing to `docs/design.md` and `docs/slides.md`.

## Deck behavior

- **Stage:** every slide is a fixed 1920×1080 box, scaled with a CSS transform to fit the window and centered. The page background is the same white, so letterboxing is invisible.
- **Keys:** Right, Space, PageDown go to the next step, then the next slide. Left and PageUp go back. Home and End jump to the first and last slide. `F` toggles fullscreen. PageUp/PageDown cover presentation clickers.
- **Steps:** any element inside a slide with `data-step="n"` stays hidden (opacity 0, space kept) until step n. A slide's step count is the highest `data-step` in it, or its `steps` prop, whichever is larger. React islands use `steps` and read the current step via `useStep()`.
- **Events:** `deck.ts` sets `data-active` on the current slide and dispatches a `deck:step` event on it. `useStep()` finds its slide with `closest('[data-slide]')` and listens.
- **URL hash:** `#3/2` (slide 3, step 2), so reloading during development keeps your place.
- **Transitions:** no slide transitions (instant cut). Step reveals fade in over 200 ms.
- **Progress:** a 4 px hairline at the bottom edge. The track uses the `rule` color, the filled part uses `ink-muted`. No slide numbers.

## Design system

Taken from anandprashant.com so the talk matches the blog: Charter text, Commit Mono code, white paper, near-black ink.

**Colors.** Reset Tailwind's default palette (`--color-*: initial`) so only these exist:

| Token | Value | Use |
| --- | --- | --- |
| `paper` | `#FFFFFF` | Background |
| `ink` | `#1A1A1A` | Text |
| `ink-muted` | `#555555` | Secondary text, labels |
| `rule` | `#E6E6E6` | Hairlines, progress track |
| `rule-strong` | `#C6C6C6` | Axes, outlines in diagrams |
| `accent` | `#185C9E` | Diagrams only, one meaning at a time |
| `syntax-*` | From the blog | Code only |

Extra semantic colors for visuals (for example, draft vs accepted vs rejected tokens) get added when the real visuals are built, not now.

**Type** (sizes on the 1920×1080 stage):

| Token | Size / line height | Weight | Use |
| --- | --- | --- | --- |
| `display` | 128 / 1.05 | 700 | Title slide |
| `title` | 72 / 1.15 | 700 | Slide headings |
| `body` | 44 / 1.4 | 400 | Text, lists |
| `small` | 30 / 1.4 | 400 | Captions, labels, speaker info |
| `code` | 34 / 1.5 | 400 mono | Code blocks |

**Layout.** 160 px side margins, 120 px top and bottom. Text measure capped at about 1400 px. Headings align top-left on content slides. Only statement and title slides are vertically centered.

**Rules** (go into `docs/design.md`):
- Emphasis comes from size, weight, position and whitespace. No colored words, no italic flourishes, no mixed fonts.
- No cards, rounded pills, colored or one-sided borders, shadows, gradients, dots or separator characters.
- List items are separated by spacing alone, with no bullet glyphs or icons.
- Code blocks sit on `paper` with no box. Highlighted lines get a faint `rule`-colored background; other lines can dim to `ink-muted`.
- Accent appears only inside diagrams and carries one meaning per slide.

## Placeholder slides

1. **Title:** talk title, name, event, date.
2. **Statement:** one large sentence ("LLMs write one token at a time."), centered.
3. **List:** heading plus three points that reveal one per step.
4. **Code:** heading plus a short Python snippet with two lines highlighted on step 2.
5. **Visual:** `TokenDemo` island. Step 1 shows a row of tokens, step 2 shows draft tokens appearing, step 3 marks some accepted and one rejected. This proves the step plumbing and the animation setup.

## Implementation steps

1. Scaffold Astro (minimal template, npm) in the repo root. Add Tailwind and React with `astro add`, then install `motion` and `@shikijs/transformers`. Add `.gitignore`.
2. Copy the six font files into `public/fonts/`. Write `global.css` with `@font-face`, the Georgia fallback metrics from the blog, `@theme` tokens and base styles. Write `code.css`.
3. Build `Deck.astro`, `deck.ts` (scaling, keys, steps, hash, progress bar) and `index.astro`.
4. Build `Slide.astro` and `Code.astro`.
5. Write the five placeholder slides, `useStep.ts` and `TokenDemo.tsx`.
6. Write `docs/design.md` and `docs/slides.md`, and link them from `AGENTS.md`.
7. Verify (below), then delete this file.

## Verification

- `npm run build` succeeds with no warnings.
- `npm run preview`, open in Chrome and step through every slide and step with the arrow keys. Reload mid-deck and check the hash restores the position.
- Check the deck at 1920×1080 and at a 16:10 laptop size: no clipping, letterboxing invisible.
- Take a screenshot of each slide and review it against the design rules.

Present with `npm run preview` and a full-screen Chrome tab. The build uses absolute asset paths, so opening `dist/index.html` directly from disk won't work.
