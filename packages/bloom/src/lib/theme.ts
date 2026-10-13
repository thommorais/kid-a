/**
 * Every light and dark pairing in the package lives here, written with
 * Tailwind's `dark:` variant. Components import these instead of repeating
 * the pairs. Roles: canvas (page), surface (raised blocks), foreground (text),
 * line (borders), accent (text accent on a surface).
 */

/** Readable text on the canvas and on surfaces. */
const foreground = 'text-bloom-foreground dark:text-bloom-foreground-dark'

/** The package typeface. Set on every root that paints its own background, portals included. */
const typeface = 'font-bloom-display'

/** The page background with its text and native control scheme. */
const canvas: string = `bg-bloom-canvas scheme-light dark:bg-bloom-canvas-dark dark:scheme-dark ${typeface} ${foreground}`

/** A raised block's fill and text, no edge. */
const surfaceFill: string = `bg-bloom-surface dark:bg-bloom-surface-dark ${typeface} ${foreground}`

/** The color of every hairline: card edges, field outlines, dividers. */
const line = 'border-bloom-line dark:border-bloom-line-dark'

/** Cards and panels: the canvas color by default, set apart by a hairline edge only. */
const surface: string = `${surfaceFill} border ${line}`

/** Floating blocks: menus, toasts, the nav bar. Same edge as a card; the shadow is added where they float. */
const raised: string = surface

const faintBorder: string = line

/** The canvas color as a fill, for marks that sit on a solid: the switch thumb. */
const canvasFill = 'bg-bloom-canvas dark:bg-bloom-canvas-dark'

/** A dim layer over a surface: bubbles, hover states, selected items. */
const dim = 'bg-bloom-foreground/8 dark:bg-bloom-foreground-dark/8'

/** The unchecked switch track: a light gray in light, a mid gray in dark. */
const trackFill = 'bg-bloom-foreground/12 dark:bg-bloom-foreground-dark/40'

/** The handle of a drawer and other low-key marks. */
const mutedFill = 'bg-bloom-foreground/30 dark:bg-bloom-foreground-dark/30'

/** A solid fill that inverts with the theme, for primary buttons and thumbs. */
const neutralFill = 'bg-bloom-foreground dark:bg-bloom-foreground-dark'
const neutralText = 'text-bloom-canvas dark:text-bloom-canvas-dark'
const neutral: string = `${neutralFill} ${neutralText}`

/** Text on a form control that opens something. */
const controlText: string = foreground

/** Text fields, selects and pickers: no fill, a hairline outline. */
const control: string = `border ${line} bg-transparent ${controlText}`

/** The backdrop behind modals: the canvas, mostly opaque. */
const scrim = 'bg-bloom-canvas/60 dark:bg-bloom-canvas-dark/80'

/** A gradient of the text color that the shimmer animation slides across the letters. */
const shimmer =
	'bg-linear-to-r from-bloom-foreground/40 via-bloom-foreground to-bloom-foreground/40 dark:from-bloom-foreground-dark/40 dark:via-bloom-foreground-dark dark:to-bloom-foreground-dark/40'

const accentText = 'text-bloom-accent dark:text-bloom-accent-dark'

/** A ring in the surface color on every child, so stacked items read as cut out of each other. */
const stackedRing = '[&>*]:ring-2 [&>*]:ring-bloom-surface dark:[&>*]:ring-bloom-surface-dark'

/** An opaque surface under each stacked child, so a translucent fill does not show its neighbor. */
const stackedFill = '[&>*]:bg-bloom-surface dark:[&>*]:bg-bloom-surface-dark'

export {
	stackedFill,
	stackedRing,
	accentText,
	canvas,
	canvasFill,
	control,
	controlText,
	dim,
	faintBorder,
	foreground,
	line,
	mutedFill,
	neutral,
	neutralFill,
	neutralText,
	raised,
	scrim,
	shimmer,
	surface,
	surfaceFill,
	trackFill,
}
