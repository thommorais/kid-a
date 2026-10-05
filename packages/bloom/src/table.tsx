import { Table as Nude } from '@journ/nude/table'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { mutedText } from './lib/text-styles'

const Root = ({ className, ...props }: ComponentPropsWithRef<'table'>) => (
	<div data-slot='table-container' className='scrollbar-bloom w-full overflow-x-auto'>
		<Nude.Root {...props} className={cn('w-full caption-bottom border-collapse text-left text-sm/6', className)} />
	</div>
)

const Caption = ({ className, ...props }: ComponentPropsWithRef<'caption'>) => (
	<Nude.Caption {...props} className={cn('mt-4 text-left', mutedText, className)} />
)

const Head = ({ className, ...props }: ComponentPropsWithRef<'thead'>) => (
	<Nude.Head {...props} className={cn('border border-current/10', className)} />
)

const Body = ({ className, ...props }: ComponentPropsWithRef<'tbody'>) => (
	<Nude.Body {...props} className={cn('border border-current/10 [&>tr:last-child]:border-b-0', className)} />
)

const Row = ({ className, ...props }: ComponentPropsWithRef<'tr'>) => (
	<Nude.Row {...props} className={cn('border-b border-current/10 hover:bg-current/5', className)} />
)

const Header = ({ className, ...props }: ComponentPropsWithRef<'th'>) => (
	<Nude.Header
		{...props}
		className={cn(
			'h-12 border-r border-b border-current/10 px-4 font-medium text-current/60 last:border-r-0',
			className,
		)}
	/>
)

const Cell = ({ className, ...props }: ComponentPropsWithRef<'td'>) => (
	<Nude.Cell
		{...props}
		className={cn('border-r border-current/10 px-4 py-2 tabular-nums last:border-r-0', className)}
	/>
)

const Table = { Root, Caption, Head, Body, Row, Header, Cell }

export { Table }
