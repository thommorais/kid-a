const displayTitle = 'text-lg/7 font-medium tracking-tight'

const displayLabel = 'text-sm/6 font-medium'

const displayHeading = 'text-base/6 font-medium'

const mutedText = 'text-sm/5 opacity-60'

const controlSize = 'py-2.5 text-base/6 sm:py-1.5 sm:text-sm/6'

const fieldText = 'placeholder:text-current/60 scheme-light dark:scheme-dark'

const fieldRing =
	'outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-bloom-focus aria-invalid:border-bloom-coral disabled:opacity-50'

const selectedWhenActive = 'data-[state=active]:bg-bloom-canvas dark:data-[state=active]:bg-bloom-canvas-dark'
const selectedWhenOn = 'data-[state=on]:bg-bloom-canvas dark:data-[state=on]:bg-bloom-canvas-dark'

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
