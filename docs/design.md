# Design system

The slides should read like a well-set page: white paper, near-black ink, one typeface, and two colors that mean something: vermilion for the small model, indigo for the big model. Clarity comes from size, weight, position and whitespace, not decoration. The deck is shown on a projector, so the paper stays pure white and colors stay dark and saturated. Tokens live in `src/styles/global.css`. Tailwind's default palette, fonts and sizes are reset, so only these exist.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `paper` | `#FFFFFF` | Background |
| `ink` | `#1A1A1A` | Text |
| `ink-muted` | `#555555` | Secondary text, captions |
| `rule` | `#E6E6E6` | Hairlines, progress track |
| `rule-strong` | `#C6C6C6` | Axes, outlines |
| `rejected` | `#9A9A9A` | Rejected guesses (dark enough to survive a projector) |
| `accent` | `#D13D16` | Vermilion. The small model in diagrams; also the progress bar and part and point numbers |
| `big` | `#1E3A7B` | Indigo. The big model in diagrams |

Syntax colors live in `src/components/code-theme.ts`: keywords and types in indigo, function calls and numbers in vermilion.

Tokens and probability bars use the same colors on every slide (`src/visuals/parts/tokens.ts`):

| Meaning | Color |
| --- | --- |
| Prompt | `ink-muted` |
| Small model's guess (unchecked or accepted), small model's `q` | `accent` |
| Rejected guess | `rejected`, struck through, then removed |
| Token from the check (new token after a rejection, or extra token), big model's `p` | `big` |

## Type

Charter for text, Commit Mono for code, both from anandprashant.com. Sizes are on the 1920×1080 stage.

| Class | Size / line height | Use |
| --- | --- | --- |
| `text-display` | 128 / 1.05, bold | Title slide, statements |
| `text-title` | 72 / 1.15, bold | Slide headings |
| `text-body` | 44 / 1.4 | Text, lists |
| `text-small` | 30 / 1.4 | Captions, labels |
| `text-code` | 28 / 1.4, mono | Code, lines in focus |
| `text-code-large` | 36 / 1.4, mono | Code on the part 5 step slides (`Code size="large"`); focus only fades |
| `text-code-small` | 18 / 1.4, mono | Code lines out of focus, long outputs (the race) |

## Layout

- Margins: `px-margin-x` (160) and `py-margin-y` (120), set by `Slide`.
- Text width: `max-w-measure` (1400).
- Content slides align top-left. Only title and statement slides center vertically.
- Two columns split the content width into 760 + 80 gap + 760 (`grid-cols-2 gap-x-20`).
- Headings may use the full content width and balance their line breaks.

## Rules

- Emphasis comes from size, weight, position and whitespace. No colored words, no italic flourishes, no mixed fonts. The one exception is the `highlight` class: a faint vermilion stroke under the key result of a slide (slides 8, 18, 19, 29). At most one per slide.
- No cards, pills, rounded boxes, shadows, gradients, or colored and one-sided borders. The one round shape is the speaker photo on slide 6.
- No dots or separator characters (`·`, `•`, `—`, `|`) between items. Use spacing, columns or separate lines.
- No colored dots or badges for status.
- Lists have no bullet glyphs. Items are separated by space.
- Code sits on the paper with no box. To focus lines, the others shrink to `text-code-small` and fade (`Code` `focus` prop).
- Diagram outlines (model boxes, memory blocks) are 2px `rule-strong`, square corners. A running model's outline turns `ink`; the big model's box and the "big model wants" outline use `big`.
- Charts have a 2px `rule-strong` baseline. Chart legends use a small square swatch, then the meaning in `ink`. Token legends (slides 17, 38) write each label in its own token color instead.
- Color appears inside diagrams, plus `accent` on the progress bar, the next part's number on section slides, answered checkpoint numbers and the numbered points on the final slide. Speed-up charts (slides 41, 44) use `accent`. Other charts stay `ink`.
- No slide transitions. Step reveals fade over 200 ms.
- Visuals build up. Each step adds to the screen and nothing earlier disappears, so the last step shows the whole idea at once. Lay sequences out in space, one column per token or one row per pass, not one after another in the same spot. No looping or auto-playing animations. A short stagger inside a step (about 250 ms per item) is fine. Two exceptions: the race replays real timings, then stays on screen; the title slide loops sentences typed by speculative decoding while it waits for the talk to start.
- Placeholders for content still to come are plain `ink-muted` text in brackets, like `[photo]`.
