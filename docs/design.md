# Design system

The slides should read like a well-set page: white paper, near-black ink, one typeface. Clarity comes from size, weight, position and whitespace, not decoration. Tokens live in `src/styles/global.css`. Tailwind's default palette, fonts and sizes are reset, so only these exist.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `paper` | `#FFFFFF` | Background |
| `ink` | `#1A1A1A` | Text |
| `ink-muted` | `#555555` | Secondary text, captions |
| `rule` | `#E6E6E6` | Hairlines, progress track |
| `rule-strong` | `#C6C6C6` | Axes, outlines, struck-out items in diagrams |
| `accent` | `#185C9E` | Diagrams only, one meaning per slide |

Syntax colors live in `src/components/code-theme.ts`.

Tokens and probability bars use the same colors on every slide (`src/visuals/parts/tokens.ts`):

| Meaning | Color |
| --- | --- |
| Prompt | `ink-muted` |
| Small model's guess (unchecked or accepted), small model's `q` | `accent` |
| Rejected guess | `rule-strong`, struck through, then removed |
| Token from the check (new token after a rejection, or extra token), big model's `p` | `ink` |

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

- Emphasis comes from size, weight, position and whitespace. No colored words, no italic flourishes, no mixed fonts.
- No cards, pills, rounded boxes, shadows, gradients, or colored and one-sided borders. The one round shape is the speaker photo on slide 6.
- No dots or separator characters (`·`, `•`, `—`, `|`) between items. Use spacing, columns or separate lines.
- No colored dots or badges for status.
- Lists have no bullet glyphs. Items are separated by space.
- Code sits on the paper with no box. To focus lines, the others shrink to `text-code-small` and fade (`Code` `focus` prop).
- Diagram outlines (model boxes, memory blocks) are 2px `rule-strong`, square corners. A running model's outline turns `ink`.
- Charts have a 2px `rule-strong` baseline. Chart legends use a small square swatch, then the meaning in `ink`. Token legends (slides 17, 38) write each label in its own token color instead.
- Accent appears only inside diagrams.
- No slide transitions. Step reveals fade over 200 ms.
- Visuals build up. Each step adds to the screen and nothing earlier disappears, so the last step shows the whole idea at once. Lay sequences out in space, one column per token or one row per pass, not one after another in the same spot. No looping or auto-playing animations. A short stagger inside a step (about 250 ms per item) is fine. The race is the one exception: it replays real timings, then stays on screen.
- Placeholders for content still to come are plain `ink-muted` text in brackets, like `[photo]`.
