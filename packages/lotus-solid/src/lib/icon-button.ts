import { interactive } from './interactive.js'
import { inkTone, solidTones } from './tones.js'
import { tv, type Recipe } from './tv.js'

type IconButtonTone = 'neutral' | 'ink' | 'coral' | 'ghost'
type IconButtonSize = 'sm' | 'md' | 'lg'
type IconButtonVariants = { tone?: IconButtonTone; size?: IconButtonSize }

const iconButton: Recipe<IconButtonVariants> = tv({
	base: [interactive, 'grid shrink-0 place-items-center rounded-full'],
	variants: {
		tone: {
			neutral: solidTones.neutral,
			ink: inkTone,
			coral: solidTones.coral,
			ghost: 'bg-current/10 text-inherit',
		},
		size: {
			sm: 'size-8 [&>svg]:size-4',
			md: 'size-10 [&>svg]:size-5',
			lg: 'size-13.5 [&>svg]:size-5',
		},
	},
	defaultVariants: { tone: 'neutral', size: 'md' },
})

export { iconButton }
export type { IconButtonSize, IconButtonTone, IconButtonVariants }
