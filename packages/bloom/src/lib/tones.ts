import { canvas, foreground, neutral, neutralFill, surface, surfaceFill } from './theme'

type Fill = 'neutral' | 'coral' | 'yellow' | 'indigo' | 'mint' | 'sky'
type SolidTone = Fill
type LabelTone = Fill
type PageTint = 'coral' | 'yellow' | 'indigo' | 'mint' | 'sky'
type SurfaceTone = 'surface' | 'coral' | 'yellow' | 'indigo' | 'mint' | 'sky'

/** Fill colors, the single source for every tone map in the package. */
const fills: Record<Fill, string> = {
	/** Inverts with the theme: a dark fill in light mode, a light fill in dark mode. */
	neutral: neutralFill,
	coral: 'bg-bloom-coral',
	yellow: 'bg-bloom-yellow',
	indigo: 'bg-bloom-indigo',
	mint: 'bg-bloom-mint',
	sky: 'bg-bloom-sky',
}

/** Fill plus readable text, for buttons. */
const solidTones: Record<SolidTone, string> = {
	neutral,
	coral: `${fills.coral} text-bloom-paper`,
	yellow: `${fills.yellow} text-bloom-ink`,
	indigo: `${fills.indigo} text-bloom-paper`,
	mint: `${fills.mint} text-bloom-ink`,
	sky: `${fills.sky} text-bloom-ink`,
}

/** Status labels: a faint wash of the color, with the color as text in dark and plain text in light. */
const labelTones: Record<LabelTone, string> = {
	neutral: `bg-bloom-foreground/8 dark:bg-bloom-foreground-dark/10 ${foreground}`,
	coral: 'bg-bloom-coral/15 text-bloom-foreground dark:text-bloom-coral',
	yellow: 'bg-bloom-yellow/25 text-bloom-foreground dark:bg-bloom-yellow/15 dark:text-bloom-yellow',
	indigo: 'bg-bloom-indigo/15 text-bloom-foreground dark:text-bloom-indigo',
	mint: 'bg-bloom-mint/20 text-bloom-foreground dark:bg-bloom-mint/15 dark:text-bloom-mint',
	sky: 'bg-bloom-sky/15 text-bloom-foreground dark:text-bloom-sky',
}

/** The dark canvas color with light text, in both themes. */
const inkTone = 'bg-bloom-ink text-bloom-paper'

/** The page background and its readable text. Follows the theme. */
const canvasTone: string = canvas

/** A page washed with a color: the wash is a flat gradient, so the canvas stays opaque under it. */
const pageTints: Record<PageTint, string> = {
	coral: `${canvas} bg-linear-to-b from-bloom-coral/10 to-bloom-coral/10`,
	yellow: `${canvas} bg-linear-to-b from-bloom-yellow/10 to-bloom-yellow/10`,
	indigo: `${canvas} bg-linear-to-b from-bloom-indigo/10 to-bloom-indigo/10`,
	mint: `${canvas} bg-linear-to-b from-bloom-mint/10 to-bloom-mint/10`,
	sky: `${canvas} bg-linear-to-b from-bloom-sky/10 to-bloom-sky/10`,
}

/** The same wash on a surface, with the edge in the color. Opaque, so it also works for modals. */
const tint = (wash: string, edge: string): string => `${surfaceFill} border ${edge} bg-linear-to-b ${wash}`

/** Surface tones shared by every block that paints its own background. */
const surfaceTones: Record<SurfaceTone, string> = {
	surface,
	coral: tint('from-bloom-coral/10 to-bloom-coral/10', 'border-bloom-coral/40'),
	yellow: tint('from-bloom-yellow/10 to-bloom-yellow/10', 'border-bloom-yellow/40'),
	indigo: tint('from-bloom-indigo/10 to-bloom-indigo/10', 'border-bloom-indigo/40'),
	mint: tint('from-bloom-mint/10 to-bloom-mint/10', 'border-bloom-mint/40'),
	sky: tint('from-bloom-sky/10 to-bloom-sky/10', 'border-bloom-sky/40'),
}

export { canvasTone, fills, inkTone, labelTones, pageTints, solidTones, surfaceTones }
export type { Fill, LabelTone, PageTint, SolidTone, SurfaceTone }
