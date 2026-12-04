import { controlSize } from './text-styles.js'
import { raised } from './theme.js'

const floatingSurface: string = `${raised} rounded-bloom z-50 min-w-40 p-1 shadow-md outline-none open:motion-safe:animate-bloom-solid-enter`

const floatingCard: string = `${floatingSurface} w-72 flex-col gap-2 p-4 open:flex`

const floatingItem: string = [
	`relative flex cursor-default items-center gap-2 px-2 ${controlSize} outline-none select-none`,
	'focus:bg-bloom-foreground/8 dark:focus:bg-bloom-foreground-dark/8 data-disabled:pointer-events-none data-disabled:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0',
].join(' ')

const floatingLabel = 'px-2 py-1.5 text-sm font-medium'

const floatingSeparator = '-mx-1 my-1 h-px bg-current/10'

export { floatingCard, floatingItem, floatingLabel, floatingSeparator, floatingSurface }
