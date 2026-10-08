import { ListRow as Nude } from '@journ/nude/list-row'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { interactive } from './lib/interactive'
import { surface } from './lib/theme'
import { tv, type Recipe } from './lib/tv'
import { TouchTarget } from './touch-target'
import type { Styled } from '@journ/nude/styled'

type ListRowTone = 'surface' | 'soft' | 'outline'

const listRow: Recipe<{ tone?: ListRowTone }> = tv({
	base: 'flex w-full items-center text-left',
	variants: {
		tone: {
			surface: `${surface} rounded-journ gap-3 px-4 py-3.5`,
			soft: 'gap-2 rounded-2xl bg-current/10 px-3 py-2.5',
			outline: 'min-h-15 gap-3 rounded-3xl border border-current/10 px-4 py-3',
		},
	},
	defaultVariants: { tone: 'surface' },
})

type ToneProps = { tone?: ListRowTone }
type ListRowProps = ToneProps & ComponentPropsWithRef<'div'>
type ListRowButtonProps = ToneProps & ComponentPropsWithRef<'button'>
type ListRowLinkProps = ToneProps & ComponentPropsWithRef<'a'>

const Root = ({ tone, className, ...props }: ListRowProps): JSX.Element => (
	<Nude.Root {...props} className={listRow({ tone, class: className })} />
)

const Button = ({ tone, className, children, ...props }: ListRowButtonProps): JSX.Element => (
	<Nude.Button {...props} className={listRow({ tone, class: cn(interactive, className) })}>
		<TouchTarget>{children}</TouchTarget>
	</Nude.Button>
)

const Link = ({ tone, className, children, ...props }: ListRowLinkProps): JSX.Element => (
	<Nude.Link {...props} className={listRow({ tone, class: cn(interactive, className) })}>
		<TouchTarget>{children}</TouchTarget>
	</Nude.Link>
)

const Leading: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Leading
		{...props}
		className={cn('flex shrink-0 items-center [&>svg]:size-4.5 [&>svg]:opacity-60', className)}
	/>
)

const Content: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Content {...props} className={cn('flex min-w-0 flex-1 flex-col gap-0.5', className)} />
)

const Title: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Title {...props} className={cn('truncate text-sm/5', className)} />
)

const Subtitle: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Subtitle {...props} className={cn('truncate font-mono text-xs uppercase opacity-60', className)} />
)

const Trailing: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Trailing
		{...props}
		className={cn(
			'flex shrink-0 items-center gap-2 font-mono text-xs uppercase opacity-60 [&>svg]:size-4.5',
			className,
		)}
	/>
)

const ListRow: {
	Root: typeof Root
	Button: typeof Button
	Link: typeof Link
	Leading: typeof Leading
	Content: typeof Content
	Title: typeof Title
	Subtitle: typeof Subtitle
	Trailing: typeof Trailing
} = { Root, Button, Link, Leading, Content, Title, Subtitle, Trailing }

export { ListRow }
export type { ListRowButtonProps, ListRowLinkProps, ListRowProps, ListRowTone }
