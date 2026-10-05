import { Table as Nude } from '@journ/nude/table'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { mutedText } from './lib/text-styles'

const Root = ({ className, ...props }: ComponentPropsWithRef<'table'>) => (
	<div data-slot='table-container' className='scrollbar-bloom w-full overflow-x-auto'>
		<Nude.Root {...props} className={cn('w-full border-collapse text-left text-sm/6', className)} />
	</div>
)

const Caption = ({ className, ...props }: ComponentPropsWithRef<'caption'>) => (
	<Nude.Caption {...props} className={cn('pb-3 text-left', mutedText, className)} />
)

const Head = (props: ComponentPropsWithRef<'thead'>) => <Nude.Head {...props} />

const Body = ({ className, ...props }: ComponentPropsWithRef<'tbody'>) => (
	<Nude.Body {...props} className={cn('[&>tr:last-child]:border-b-0', className)} />
)

const Row = ({ className, ...props }: ComponentPropsWithRef<'tr'>) => (
	<Nude.Row {...props} className={cn('border-b border-current/10 hover:bg-current/5', className)} />
)

const Header = ({ className, ...props }: ComponentPropsWithRef<'th'>) => (
	<Nude.Header
		{...props}
		className={cn('border-b border-current/15 px-3 py-2 font-mono text-xs font-normal uppercase opacity-60', className)}
	/>
)

const Cell = ({ className, ...props }: ComponentPropsWithRef<'td'>) => (
	<Nude.Cell {...props} className={cn('px-3 py-3 tabular-nums', className)} />
)

const Table = { Root, Caption, Head, Body, Row, Header, Cell }

export { Table }
