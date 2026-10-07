import { controlSize } from './text-styles'
import { surfaceTones, type SurfaceTone } from './tones'
import { tv, type Recipe } from './tv'
import { raised, scrim } from './theme'

/** Surface and item styles shared by floating menus (select, dropdown menu, popover, hover card). */
const floatingSurface: string = `${raised} z-50 min-w-40 p-1 shadow-md outline-none`

/** A floating surface that holds free-form content (popover, hover card). */
const floatingCard: string = `${floatingSurface} flex w-72 flex-col gap-2 p-4`

const floatingItem: string = [
	`relative flex cursor-default items-center gap-2 px-2 ${controlSize} outline-none select-none`,
	'data-[highlighted]:bg-bloom-foreground/8 dark:data-[highlighted]:bg-bloom-foreground-dark/8 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0',
].join(' ')

const floatingLabel = 'px-2 py-1.5 text-sm font-medium'

const floatingSeparator = '-mx-1 my-1 h-px bg-current/10'

/** Backdrop behind dialogs, alert dialogs, sheets and drawers. */
const modalOverlay: string = `fixed inset-0 ${scrim}`

/** Centered panel shared by Dialog and AlertDialog. */
const centeredPanel: Recipe<{ tone?: SurfaceTone }> = tv({
	base: 'rounded-bloom fixed top-1/2 left-1/2 flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col gap-4 p-6 outline-none',
	variants: { tone: surfaceTones },
	defaultVariants: { tone: 'surface' },
})

export { centeredPanel, floatingCard, floatingItem, floatingLabel, floatingSeparator, floatingSurface, modalOverlay }
