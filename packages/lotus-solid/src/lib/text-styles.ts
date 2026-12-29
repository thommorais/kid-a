const displayTitle = 'font-journ-display text-3xl/[0.95] font-semibold uppercase'

const displayLabel = 'font-journ-display text-xl/none font-semibold uppercase'

const displayHeading = 'font-journ-display text-2xl/none font-semibold uppercase'

const mutedText = 'text-sm/5 opacity-70'

const controlSize = 'py-2.5 text-base/6 sm:py-1.5 sm:text-sm/6'

const fieldText = 'placeholder:text-current/70 scheme-light dark:scheme-dark'

const fieldRing =
	'outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-journ-focus aria-invalid:outline-2 aria-invalid:outline-solid aria-invalid:outline-journ-coral disabled:opacity-50'

const selectedWhenActive = 'data-[state=active]:bg-journ-paper data-[state=active]:text-journ-ink'
const selectedWhenOn = 'data-[state=on]:bg-journ-paper data-[state=on]:text-journ-ink'

const neutralWhenOn =
	'data-[state=on]:bg-journ-foreground data-[state=on]:text-journ-canvas dark:data-[state=on]:bg-journ-foreground-dark dark:data-[state=on]:text-journ-canvas-dark'
const selectedWhenCurrent = 'aria-[current=page]:bg-journ-sky aria-[current=page]:text-journ-ink'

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
