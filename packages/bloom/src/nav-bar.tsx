import { NavBar as Nude } from '@journ/nude/nav-bar'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { interactive } from './lib/interactive'
import { selectedWhenCurrent } from './lib/text-styles'
import { foreground, raised } from './lib/theme'
import { TouchTarget } from './touch-target'

const Root = ({ className, ...props }: ComponentPropsWithRef<'nav'>) => (
	<Nude.Root {...props} className={cn(raised, 'flex items-center justify-between rounded-full p-1.5', className)} />
)

const Item = ({ className, children, ...props }: ComponentPropsWithRef<'a'>) => (
	<Nude.Item
		{...props}
		className={cn(
			interactive,
			foreground,
			'grid size-10 place-items-center rounded-full [&>svg]:size-5',
			selectedWhenCurrent,
			className,
		)}
	>
		<TouchTarget>{children}</TouchTarget>
	</Nude.Item>
)

const NavBar = { Root, Item }

export { NavBar }
