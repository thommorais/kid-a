import { Alert as Nude } from '@journ/nude/alert'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { surfaceTones } from './lib/tones'
import { tv, type VariantProps } from './lib/tv'
import { displayLabel } from './lib/text-styles'

const alertRoot = tv({
	base: 'rounded-journ flex items-start gap-3 p-4',
	variants: { tone: surfaceTones },
	defaultVariants: { tone: 'surface' },
})

type RootProps = ComponentPropsWithRef<'div'> & VariantProps<typeof alertRoot>

const Root = ({ tone, className, ...props }: RootProps) => (
	<Nude.Root role='alert' {...props} className={alertRoot({ tone, class: className })} />
)

const Icon = ({ className, ...props }: ComponentPropsWithRef<'span'>) => (
	<Nude.Icon aria-hidden {...props} className={cn('mt-0.5 shrink-0 [&>svg]:size-5', className)} />
)

const Body = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<Nude.Body {...props} className={cn('flex min-w-0 flex-1 flex-col gap-1', className)} />
)

const Title = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Title {...props} className={cn(displayLabel, className)} />
)

const Description = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Description {...props} className={cn('text-sm/5 opacity-80', className)} />
)

const Actions = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<Nude.Actions {...props} className={cn('mt-2 flex items-center gap-2', className)} />
)

const Alert = { Root, Icon, Body, Title, Description, Actions }

export { Alert }
export type { RootProps as AlertProps }
