import { Table as Nude } from '@journ/nude/table'
import { cn } from './lib/cn'
import { mutedText } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<'table'> = ({ className, ...props }) => (
	<div data-slot='table-container' className='scrollbar-journ w-full overflow-x-auto'>
		<Nude.Root {...props} className={cn('w-full border-collapse text-left text-sm/6', className)} />
	</div>
)

const Caption: Styled<'caption'> = ({ className, ...props }) => (
	<Nude.Caption {...props} className={cn('pb-3 text-left', mutedText, className)} />
)

const Head: Styled<'thead'> = props => <Nude.Head {...props} />

const Body: Styled<'tbody'> = ({ className, ...props }) => (
	<Nude.Body {...props} className={cn('[&>tr:last-child]:border-b-0', className)} />
)

const Row: Styled<'tr'> = ({ className, ...props }) => (
	<Nude.Row {...props} className={cn('border-b border-current/10 hover:bg-current/5', className)} />
)

const Header: Styled<'th'> = ({ className, ...props }) => (
	<Nude.Header
		{...props}
		className={cn('border-b border-current/15 px-3 py-2 font-mono text-xs font-normal uppercase opacity-60', className)}
	/>
)

const Cell: Styled<'td'> = ({ className, ...props }) => (
	<Nude.Cell {...props} className={cn('px-3 py-3 tabular-nums', className)} />
)

const Table: {
	Root: typeof Root
	Caption: typeof Caption
	Head: typeof Head
	Body: typeof Body
	Row: typeof Row
	Header: typeof Header
	Cell: typeof Cell
} = { Root, Caption, Head, Body, Row, Header, Cell }

export { Table }
