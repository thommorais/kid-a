import { line } from './theme'
import { tv, type Recipe } from './tv'

/** A bordered square that holds an icon: card icons, empty states, dropzones. */
const iconTile: Recipe<{ size?: 'md' | 'lg'; tone?: 'outline' | 'soft' }> = tv({
	base: 'grid shrink-0 place-items-center',
	variants: {
		size: {
			md: 'size-10 [&>svg]:size-5',
			lg: 'size-12 [&>svg]:size-6',
		},
		tone: {
			outline: `border ${line}`,
			soft: 'bg-current/8',
		},
	},
	defaultVariants: { size: 'md', tone: 'outline' },
})

export { iconTile }
