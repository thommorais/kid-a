import { line } from './theme.js'
import { labelTones } from './tones.js'
import { tv, type Recipe } from './tv.js'

type IconTileTone = 'outline' | 'coral' | 'yellow' | 'indigo' | 'mint' | 'sky' | 'soft'

const iconTile: Recipe<{ size?: 'md' | 'lg'; tone?: IconTileTone }> = tv({
	base: 'grid shrink-0 place-items-center',
	variants: {
		size: {
			md: 'size-10 [&>svg]:size-5',
			lg: 'size-12 [&>svg]:size-6',
		},
		tone: {
			outline: `border ${line}`,
			coral: labelTones.coral,
			yellow: labelTones.yellow,
			indigo: labelTones.indigo,
			mint: labelTones.mint,
			sky: labelTones.sky,
			soft: 'bg-current/8',
		},
	},
	defaultVariants: { size: 'md', tone: 'outline' },
})

export { iconTile }
export type { IconTileTone }
