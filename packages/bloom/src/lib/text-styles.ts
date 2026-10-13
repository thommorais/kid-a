/** Heading used by every title in the package. */
const displayTitle = 'text-lg/7 font-medium tracking-tight'

/** Small label: stat names, alert and toast titles. */
const displayLabel = 'text-sm/6 font-medium'

/** Medium heading: accordion triggers, calendar and month headings. */
const displayHeading = 'text-base/6 font-medium'

/** Secondary text: same color at reduced opacity, never a separate gray. */
const mutedText = 'text-sm/5 opacity-60'

/** Touch-first control sizing: 16px on mobile, 14px from `sm` up. */
const controlSize = 'py-2.5 text-base/6 sm:py-1.5 sm:text-sm/6'

/** Colour scheme and placeholder shared by every text field. */
const fieldText = 'placeholder:text-current/40 scheme-light dark:scheme-dark'

/** Focus, invalid and disabled states shared by every text field. */
const fieldRing =
	'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bloom-sky aria-invalid:border-bloom-coral disabled:opacity-50'

/**
 * The "you are here" fill, one string per state attribute because Tailwind needs full class names.
 * Tabs and toggles sit in a dim track, so the selected one takes the canvas color; nav items sit on
 * the page, so the current one takes the dim wash.
 */
const selectedWhenActive = 'data-[state=active]:bg-bloom-canvas dark:data-[state=active]:bg-bloom-canvas-dark'
const selectedWhenOn = 'data-[state=on]:bg-bloom-canvas dark:data-[state=on]:bg-bloom-canvas-dark'

/** The selected filter chip: the neutral fill, which inverts with the theme. */
const neutralWhenOn =
	'data-[state=on]:bg-bloom-foreground data-[state=on]:text-bloom-canvas dark:data-[state=on]:bg-bloom-foreground-dark dark:data-[state=on]:text-bloom-canvas-dark'
const selectedWhenCurrent =
	'border border-transparent aria-[current=page]:border-bloom-line aria-[current=page]:bg-bloom-foreground/4 dark:aria-[current=page]:border-bloom-line-dark dark:aria-[current=page]:bg-bloom-foreground-dark/4'

export {
	controlSize,
	displayHeading,
	displayLabel,
	displayTitle,
	fieldRing,
	fieldText,
	mutedText,
	neutralWhenOn,
	selectedWhenActive,
	selectedWhenCurrent,
	selectedWhenOn,
}
