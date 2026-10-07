import { Alert as Nude } from '@journ/nude/alert'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { surfaceTones, type SurfaceTone } from './lib/tones'
import { tv } from './lib/tv'
import { displayLabel } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const alertRoot = tv({
	base: 'rounded-bloom flex items-start gap-3 p-4',
	variants: { tone: surfaceTones },
	defaultVariants: { tone: 'surface' },
})

type RootProps = ComponentPropsWithRef<'div'> & { tone?: SurfaceTone }

const Root = ({ tone, className, ...props }: RootProps): JSX.Element => (
	<Nude.Root role='alert' {...props} className={alertRoot({ tone, class: className })} />
)

const Icon: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Icon aria-hidden {...props} className={cn('mt-0.5 shrink-0 [&>svg]:size-5', className)} />
)

const Body: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Body {...props} className={cn('flex min-w-0 flex-1 flex-col gap-1', className)} />
)

const Title: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Title {...props} className={cn(displayLabel, className)} />
)

const Description: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Description {...props} className={cn('text-sm/5 opacity-80', className)} />
)

const Actions: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Actions {...props} className={cn('mt-2 flex items-center gap-2', className)} />
)

const Alert: {
	Root: typeof Root
	Icon: typeof Icon
	Body: typeof Body
	Title: typeof Title
	Description: typeof Description
	Actions: typeof Actions
} = { Root, Icon, Body, Title, Description, Actions }

export { Alert }
export type { RootProps as AlertProps }
