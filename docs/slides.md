# Writing slides

## Run

```bash
npm run dev      # http://localhost:4321, hot reload
npm run build    # static site in dist/
npm run preview  # serve dist/ for presenting
```

Present from `npm run preview` in a full-screen Chrome tab. Opening `dist/index.html` from disk doesn't work.

Keys: Right, Space, PageDown go forward. Left, PageUp go back. Home and End jump to the ends. `F` toggles fullscreen. The URL hash (`#3/2` is slide 3, step 2) keeps your place on reload.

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
<Code code={source} lang="python" highlight={[3, 4]} markStep={1} />
```

At `markStep`, lines outside `highlight` fade. Components: `src/components/Code.astro`, theme in `code-theme.ts`.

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

`active` is false while another slide shows, so pause loops then. For Three.js or other code that touches `window` during render, use `client:only="react"`. See `src/visuals/TokenDemo.tsx` for an example.

## Where things live

- `src/pages/index.astro`: collects slides
- `src/layouts/Deck.astro`: page shell, stage, progress bar
- `src/scripts/deck.ts`: keys, steps, hash, scaling
- `src/styles/`: tokens, fonts, code styles
