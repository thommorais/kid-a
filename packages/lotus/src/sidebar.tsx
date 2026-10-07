import { Sidebar as Nude } from '@journ/nude/sidebar'
import { cn } from './lib/cn'
import { interactive } from './lib/interactive'
import { TouchTarget } from './touch-target'
import { selectedWhenCurrent } from './lib/text-styles'
import { faintBorder, surfaceFill } from './lib/theme'
import type { Styled } from '@journ/nude/styled'

const Layout: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Layout {...props} className={cn('flex min-h-dvh w-full', className)} />
)

const Content: Styled<'main'> = ({ className, ...props }) => (
	<Nude.Content {...props} className={cn('min-w-0 flex-1 p-6 lg:p-10', className)} />
)

const Root: Styled<'aside'> = ({ className, ...props }) => (
	<Nude.Root
		{...props}
		className={cn(
			surfaceFill,
			faintBorder,
			'sticky top-0 flex h-dvh w-64 shrink-0 flex-col gap-4 border-r p-4',
			className,
		)}
	/>
)

const Header: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Header {...props} className={cn('flex items-center gap-3 px-2 pt-2', className)} />
)

const Body: Styled<'nav'> = ({ className, ...props }) => (
	<Nude.Body {...props} className={cn('scrollbar-journ flex flex-1 flex-col gap-6 overflow-y-auto', className)} />
)

const Section: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Section {...props} className={cn('flex flex-col gap-1', className)} />
)

const Heading: Styled<'h3'> = ({ className, ...props }) => (
	<Nude.Heading {...props} className={cn('px-3 pb-1 font-mono text-xs uppercase opacity-60', className)} />
)

const Item: Styled<'a'> = ({ className, children, ...props }) => (
	<Nude.Item
		{...props}
		className={cn(
			interactive,
			'flex items-center gap-3 rounded-full px-3 py-2.5 text-sm/6 font-medium [&>svg]:size-4 [&>svg]:shrink-0',
			selectedWhenCurrent,
			className,
		)}
	>
		<TouchTarget>{children}</TouchTarget>
	</Nude.Item>
)

const Footer: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Footer {...props} className={cn('flex items-center gap-3 border-t border-current/10 px-2 pt-4', className)} />
)

const Sidebar: {
	Layout: typeof Layout
	Root: typeof Root
	Header: typeof Header
	Body: typeof Body
	Section: typeof Section
	Heading: typeof Heading
	Item: typeof Item
	Footer: typeof Footer
	Content: typeof Content
} = { Layout, Root, Header, Body, Section, Heading, Item, Footer, Content }

export { Sidebar }
