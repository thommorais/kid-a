import { Sidebar as Nude } from '@journ/nude-solid/sidebar'
import { cn } from './lib/cn.js'
import { interactive } from './lib/interactive.js'
import { pressablePart, styledPart } from './lib/styled-part.jsx'
import { selectedWhenCurrent } from './lib/text-styles.js'
import { faintBorder, surfaceFill } from './lib/theme.js'

const Layout = styledPart<'div'>(Nude.Layout, props => cn('flex min-h-dvh w-full', props.class))
const Content = styledPart<'main'>(Nude.Content, props => cn('min-w-0 flex-1 p-6 lg:p-10', props.class))
const Root = styledPart<'aside'>(Nude.Root, props =>
	cn(surfaceFill, faintBorder, 'sticky top-0 flex h-dvh w-64 shrink-0 flex-col gap-4 border-r p-4', props.class),
)
const railParts = [
	'[&_[data-slot=sidebar-header]]:justify-center [&_[data-slot=sidebar-header]]:p-0 [&_[data-slot=sidebar-header]]:pb-3.5',
	'[&_[data-slot=sidebar-body]]:items-center [&_[data-slot=sidebar-body]]:gap-2.5',
	'[&_[data-slot=sidebar-section]]:items-center [&_[data-slot=sidebar-section]]:gap-2.5',
	'[&_[data-slot=sidebar-footer]]:flex-col [&_[data-slot=sidebar-footer]]:gap-2.5 [&_[data-slot=sidebar-footer]]:border-0 [&_[data-slot=sidebar-footer]]:p-0',
].join(' ')
const Rail = styledPart<'aside'>(Nude.Root, props =>
	cn('sticky top-0 flex h-dvh w-20 shrink-0 flex-col items-center gap-2.5 py-5', railParts, props.class),
)
const Header = styledPart<'div'>(Nude.Header, props => cn('flex items-center gap-3 px-2 pt-2', props.class))
const Body = styledPart<'nav'>(Nude.Body, props =>
	cn('scrollbar-journ flex flex-1 flex-col gap-6 overflow-y-auto', props.class),
)
const Section = styledPart<'div'>(Nude.Section, props => cn('flex flex-col gap-1', props.class))
const Heading = styledPart<'h3'>(Nude.Heading, props =>
	cn('px-3 pb-1 font-mono text-xs uppercase opacity-60', props.class),
)
const Item = pressablePart<'a'>(Nude.Item, props =>
	cn(
		interactive,
		'flex items-center gap-3 rounded-full px-3 py-2.5 text-sm/6 font-medium [&>svg]:size-4 [&>svg]:shrink-0',
		selectedWhenCurrent,
		props.class,
	),
)
const RailItem = pressablePart<'a'>(Nude.Item, props =>
	cn(
		interactive,
		'grid size-12 shrink-0 place-items-center rounded-full [&>svg]:size-5 [&>svg]:opacity-55 aria-[current=page]:[&>svg]:opacity-100',
		selectedWhenCurrent,
		props.class,
	),
)
const Footer = styledPart<'div'>(Nude.Footer, props =>
	cn('flex items-center gap-3 border-t border-current/10 px-2 pt-4', props.class),
)
const Sidebar = { Layout, Content, Root, Rail, Header, Body, Section, Heading, Item, RailItem, Footer }

export { Sidebar }
