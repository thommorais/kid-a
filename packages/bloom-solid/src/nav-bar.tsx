import { NavBar as Nude } from '@journ/nude-solid/nav-bar'
import { cn } from './lib/cn.js'
import { pressablePart, styledPart } from './lib/styled-part.jsx'
import { raised, foreground } from './lib/theme.js'
import { interactive } from './lib/interactive.js'
import { selectedWhenCurrent } from './lib/text-styles.js'

const Root = styledPart<'nav'>(Nude.Root, props => cn(raised, 'flex items-center gap-1 p-1', props.class))
const Item = pressablePart<'a'>(Nude.Item, props =>
	cn(
		interactive,
		foreground,
		'grid h-10 min-w-10 flex-1 place-items-center [&>svg]:size-5',
		selectedWhenCurrent,
		props.class,
	),
)
const NavBar = { Root, Item }

export { NavBar }
