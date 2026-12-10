const foreground = 'text-journ-foreground dark:text-journ-foreground-dark'

const canvas: string = `bg-journ-canvas scheme-light dark:bg-journ-canvas-dark dark:scheme-dark ${foreground}`

const surfaceFill: string = `bg-journ-surface dark:bg-journ-surface-dark ${foreground}`

const surface: string = `${surfaceFill} ring-1 ring-journ-foreground/5 dark:ring-0`

const raised: string = `${surfaceFill} ring-1 ring-journ-foreground/10 dark:ring-journ-foreground-dark/10`

const faintBorder = 'border-journ-foreground/10 dark:border-journ-foreground-dark/10'

const dim = 'bg-journ-foreground/10 dark:bg-journ-foreground-dark/10'

const mutedFill = 'bg-journ-foreground/30 dark:bg-journ-foreground-dark/30'

const neutralFill = 'bg-journ-foreground dark:bg-journ-foreground-dark'
const neutralText = 'text-journ-canvas dark:text-journ-canvas-dark'
const neutral: string = `${neutralFill} ${neutralText}`

const controlText = 'text-journ-foreground dark:text-journ-ink'

const control: string = `bg-journ-surface ${controlText} ring-1 ring-journ-foreground/15 dark:bg-journ-paper dark:ring-0`

const nativeDialogBackdrop = 'backdrop:bg-journ-ink/60'

const progressTones = {
	neutral:
		'[--journ-progress-fill:var(--color-journ-foreground)] dark:[--journ-progress-fill:var(--color-journ-foreground-dark)]',
	coral: '[--journ-progress-fill:var(--color-journ-coral)]',
	yellow: '[--journ-progress-fill:var(--color-journ-yellow)]',
	indigo: '[--journ-progress-fill:var(--color-journ-indigo)]',
	mint: '[--journ-progress-fill:var(--color-journ-mint)]',
	sky: '[--journ-progress-fill:var(--color-journ-sky)]',
}

const shimmer =
	'bg-linear-to-r from-journ-foreground/40 via-journ-foreground to-journ-foreground/40 dark:from-journ-foreground-dark/40 dark:via-journ-foreground-dark dark:to-journ-foreground-dark/40'

const accentText = 'text-journ-accent dark:text-journ-accent-dark'

const stackedRing = '[&>*]:ring-2 [&>*]:ring-journ-surface dark:[&>*]:ring-journ-surface-dark'

export {
	accentText,
	canvas,
	control,
	controlText,
	dim,
	faintBorder,
	foreground,
	mutedFill,
	nativeDialogBackdrop,
	neutral,
	neutralFill,
	neutralText,
	progressTones,
	raised,
	shimmer,
	stackedRing,
	surface,
	surfaceFill,
}
