# Writing slides

## Run

```bash
npm run dev      # http://localhost:4321, hot reload
npm run build    # static site in dist/
npm run preview  # serve dist/ for presenting
```

Present from `npm run preview` in a full-screen Chrome tab. Opening `dist/index.html` from disk doesn't work.

Keys: Right, Space, PageDown go forward. Left, PageUp go back. Home and End jump to the ends. `F` toggles fullscreen. The URL hash (`#3/2` is slide 3, step 2) keeps your place on reload.

On touch screens (phones, tablets) the deck switches to scroll mode instead: all slides stacked vertically at page width, each at its last step, code focused as at step 0. Visuals count as active while on screen. Check that a new slide still reads well this way.

## Add a slide

Each file in `src/slides/` is one slide, ordered by filename (`01-title.astro`, `02-...`). Leave gaps or rename to reorder.

```astro
---
import Slide from '../components/Slide.astro';
---

<Slide title="Heading">
  <p class="max-w-measure text-body">Text.</p>
</Slide>
```

`Slide` props: `layout` (`content`, `title`, `statement`), `title`, `steps`.

## Steps

Step 0 is the slide as it first appears. Each forward key press shows the next step, then moves to the next slide.

- `data-step="n"` on any element hides it (space kept) until step n.
- `data-mark="n"` adds the class `is-marked` from step n, without hiding.
- The step count is the highest of these, or the `steps` prop.

## Code

```astro
<Code code={source} focus={['1-5', '6-10', '12,13']} />
```

`focus` walks through the code: entry n lists the lines in focus at step n (`''` for none). Lines out of focus shrink and fade. Long listings should focus something at step 0 so they fit. Components: `src/components/Code.astro`, theme in `code-theme.ts`.

## Checkpoints

`src/components/Checkpoint.astro` lays out slides 12, 20, 28, 36 and 41: one answer per question (`null` while open), each a short text and an optional thumbnail (`visual`, e.g. `'flat'` for `src/visuals/parts/MiniFlat.tsx`). Add new thumbnails to its `visuals` map. `reveal` shows each answer on its own click (slide 41).

## Section slides

`src/components/Section.astro` lists the parts (`src/data/sections.ts`) with the next one in bold. Each part links to the slide after its section slide (files named `*-section.astro`, in order). Each `NNb-section.astro` slide sets `current`.

## Interactive visuals

Visuals are React components in `src/visuals/`, using Motion (`motion/react`) for animation.

```tsx
const ref = useRef<HTMLDivElement>(null);
const { active, step } = useStep(ref);
return <div ref={ref}>...</div>;
```

Use them with `client:load`, and set `steps` on the slide:

```astro
<Slide title="Guess, then check" steps={2}>
  <TokenDemo client:load />
</Slide>
```

`active` is false while another slide shows, so pause loops then. For Three.js or other code that touches `window` during render, use `client:only="react"`. See `src/visuals/RoundGrid.tsx` for an example. Static visuals need no `client:` directive and no `useStep`.

Shared pieces live in `src/visuals/parts/`:

- `tokens.ts`: token colors (`tokenClass.guess` and so on)
- `MiniFlat.tsx`, `MiniRounds.tsx`, `MiniOdds.tsx`: checkpoint thumbnails
- `ModelSize.tsx`: the big and small model as 100 MB squares
- `SpeedScale.tsx`: the 0 to 40 tokens/s scale with the 19 tokens/s limit (slides 2, 3 and 9)
- `HBars.tsx`: horizontal probability bars (slides 7 and 8)
- `WeightsTrip.tsx`: memory, link, compute and the tokens one trip produces (slides 9 and 11)

`RoundGrid.tsx` draws round 1 as columns that gain rows over slides 15 to 17 (and, with `code`, the parts slides 30 and 31 explain), `RoundCases.tsx` the worst and best round (18), `LoopFlow.tsx` the loop flowchart (19, and 27b with `math`), `Greedy.tsx` the greedy check (21), `OutOf100.tsx` coffee, tea and milk as rounds out of 100 with one `stage` per slide (22 to 27), `RewindTape.tsx` the rewind (33), `TextTypes.tsx` speed-up by text type (37), `GuessChain.tsx` the chance each guess counts (39), `SpeedupVsK.tsx` speed-up against k (40), and `RaceExplained.tsx` the race output with its numbers (38), `Race.tsx` the race (slide 3), `TitleStream.tsx` the looping sentences on the title slide, `InPractice.tsx` one long sentence round by round (42b).

Slide code comes from `src/data/code.ts`, which cuts chunks straight out of `code/speculative.py` (slides 8 and 29 to 35). Edit the Python file, not the slides.

The dev server sometimes misses Tailwind classes used for the first time in a new file. Restart it if a new class has no effect.

Data lives in `src/data/`. Files marked PLACEHOLDER are listed in [talk/numbers.md](talk/numbers.md).

## Where things live

- `src/pages/index.astro`: collects slides
- `src/layouts/Deck.astro`: page shell, stage, progress bar
- `src/scripts/deck.ts`: keys, steps, hash, scaling, scroll mode
- `src/styles/`: tokens, fonts, code styles
