import { NavBar as Nude } from '@journ/nude/nav-bar'
import { cn } from './lib/cn'
import { interactive } from './lib/interactive'
import { selectedWhenCurrent } from './lib/text-styles'
import { foreground, raised } from './lib/theme'
import { TouchTarget } from './touch-target'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<'nav'> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn(raised, 'flex items-center gap-1 rounded-full p-2', className)} />
)

const Item: Styled<'a'> = ({ className, children, ...props }) => (
	<Nude.Item
		{...props}
		className={cn(
			interactive,
			foreground,
			'grid h-12 min-w-12 flex-1 place-items-center rounded-full [&>svg]:size-5 [&>svg]:opacity-60 aria-[current=page]:[&>svg]:opacity-100',
			selectedWhenCurrent,
			className,
		)}
	>
		<TouchTarget>{children}</TouchTarget>
	</Nude.Item>
)

const NavBar: {
	Root: typeof Root
	Item: typeof Item
} = { Root, Item }

export { NavBar }
