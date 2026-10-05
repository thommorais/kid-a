/**
 * Every light and dark pairing in the package lives here, written with
 * Tailwind's `dark:` variant. Components import these instead of repeating
 * the pairs. Roles: canvas (page), surface (raised blocks), foreground (text),
 * accent (text accent on a surface).
 */

/** Readable text on the canvas and on surfaces. */
const foreground = 'text-bloom-foreground dark:text-bloom-foreground-dark'

/** The page background with its text and native control scheme. */
const canvas = `bg-bloom-canvas scheme-light dark:bg-bloom-canvas-dark dark:scheme-dark ${foreground}`

/** A raised block's fill and text, no edge. */
const surfaceFill = `bg-bloom-surface dark:bg-bloom-surface-dark ${foreground}`

/** Cards: a faint edge in light, none in dark where the fill already separates. */
const surface = `${surfaceFill} ring-1 ring-bloom-foreground/5 dark:ring-0`

/** Floating blocks that need an edge in both themes: menus, toasts, the nav bar. */
const raised = `${surfaceFill} ring-1 ring-bloom-foreground/10 dark:ring-bloom-foreground-dark/10`

const faintBorder = 'border-bloom-foreground/10 dark:border-bloom-foreground-dark/10'

/** A dim layer over a surface: inputs, bubbles, hover states. */
const dim = 'bg-bloom-foreground/10 dark:bg-bloom-foreground-dark/10'

/** The handle of a drawer and other low-key marks. */
const mutedFill = 'bg-bloom-foreground/30 dark:bg-bloom-foreground-dark/30'

/** A solid fill that inverts with the theme, for neutral buttons and thumbs. */
const neutralFill = 'bg-bloom-foreground dark:bg-bloom-foreground-dark'
const neutralText = 'text-bloom-canvas dark:text-bloom-canvas-dark'
const neutral = `${neutralFill} ${neutralText}`

/** Text on a form control that opens something. */
const controlText = 'text-bloom-foreground dark:text-bloom-ink'

/** Selects and pickers read as light fields in both themes, never as buttons. */
const control = `bg-bloom-surface ${controlText} ring-1 ring-bloom-foreground/15 dark:bg-bloom-paper dark:ring-0`

/** A gradient of the text color that the shimmer animation slides across the letters. */
const shimmer =
	'bg-linear-to-r from-bloom-foreground/40 via-bloom-foreground to-bloom-foreground/40 dark:from-bloom-foreground-dark/40 dark:via-bloom-foreground-dark dark:to-bloom-foreground-dark/40'

const accentText = 'text-bloom-accent dark:text-bloom-accent-dark'

export {
	accentText,
	canvas,
	control,
	controlText,
	dim,
	faintBorder,
	foreground,
	mutedFill,
	neutral,
	neutralFill,
	neutralText,
	raised,
	shimmer,
	surface,
	surfaceFill,
}
