const foreground = 'text-bloom-foreground dark:text-bloom-foreground-dark'

const typeface = 'font-bloom-display'

const canvas: string = `bg-bloom-canvas scheme-light dark:bg-bloom-canvas-dark dark:scheme-dark ${typeface} ${foreground}`

const surfaceFill: string = `bg-bloom-surface dark:bg-bloom-surface-dark ${typeface} ${foreground}`

const line = 'border-bloom-line dark:border-bloom-line-dark'

const surface: string = `${surfaceFill} border ${line}`

const raised: string = surface

const faintBorder: string = line

const canvasFill = 'bg-bloom-canvas dark:bg-bloom-canvas-dark'

const dim = 'bg-bloom-foreground/8 dark:bg-bloom-foreground-dark/8'

const trackFill = 'bg-bloom-foreground/12 dark:bg-bloom-foreground-dark/40'

const mutedFill = 'bg-bloom-foreground/30 dark:bg-bloom-foreground-dark/30'

const neutralFill = 'bg-bloom-foreground dark:bg-bloom-foreground-dark'
const neutralText = 'text-bloom-canvas dark:text-bloom-canvas-dark'
const neutral: string = `${neutralFill} ${neutralText}`

const controlText: string = foreground

const control: string = `border ${line} bg-transparent ${controlText}`

const scrim = 'bg-bloom-canvas/60 dark:bg-bloom-canvas-dark/80'
const nativeDialogBackdrop = 'backdrop:bg-bloom-canvas/60 dark:backdrop:bg-bloom-canvas-dark/80'
const progressTones = {
	neutral:
		'[--bloom-progress-fill:var(--color-bloom-foreground)] dark:[--bloom-progress-fill:var(--color-bloom-foreground-dark)]',
	coral: '[--bloom-progress-fill:var(--color-bloom-coral)]',
	yellow: '[--bloom-progress-fill:var(--color-bloom-yellow)]',
	indigo: '[--bloom-progress-fill:var(--color-bloom-indigo)]',
	mint: '[--bloom-progress-fill:var(--color-bloom-mint)]',
	sky: '[--bloom-progress-fill:var(--color-bloom-sky)]',
}

const shimmer =
	'bg-linear-to-r from-bloom-foreground/40 via-bloom-foreground to-bloom-foreground/40 dark:from-bloom-foreground-dark/40 dark:via-bloom-foreground-dark dark:to-bloom-foreground-dark/40'

const accentText = 'text-bloom-accent dark:text-bloom-accent-dark'

const stackedRing = '[&>*]:ring-2 [&>*]:ring-bloom-surface dark:[&>*]:ring-bloom-surface-dark'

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
	nativeDialogBackdrop,
	progressTones,
	shimmer,
	surface,
	surfaceFill,
	trackFill,
}
