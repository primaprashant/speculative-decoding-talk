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

Syntax colors live in `src/components/code-theme.ts`. Add semantic colors for visuals (draft, accepted, rejected) here when a real visual needs them.

## Type

Charter for text, Commit Mono for code, both from anandprashant.com. Sizes are on the 1920×1080 stage.

| Class | Size / line height | Use |
| --- | --- | --- |
| `text-display` | 128 / 1.05, bold | Title slide, statements |
| `text-title` | 72 / 1.15, bold | Slide headings |
| `text-body` | 44 / 1.4 | Text, lists |
| `text-small` | 30 / 1.4 | Captions, labels |
| `text-code` | 34 / 1.5, mono | Code |

## Layout

- Margins: `px-margin-x` (160) and `py-margin-y` (120), set by `Slide`.
- Text width: `max-w-measure` (1400).
- Content slides align top-left. Only title and statement slides center vertically.

## Rules

- Emphasis comes from size, weight, position and whitespace. No colored words, no italic flourishes, no mixed fonts.
- No cards, pills, rounded boxes, shadows, gradients, or colored and one-sided borders.
- No dots or separator characters (`·`, `•`, `—`, `|`) between items. Use spacing, columns or separate lines.
- No colored dots or badges for status.
- Lists have no bullet glyphs. Items are separated by space.
- Code sits on the paper with no box. To focus lines, fade the others (`Code` `highlight` prop).
- Accent appears only inside diagrams.
- No slide transitions. Step reveals fade over 200 ms.
