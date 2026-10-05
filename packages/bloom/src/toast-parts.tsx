'use client'

import * as Nude from '@journ/nude/toast-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { line, raised } from './lib/theme'
import { displayLabel } from './lib/text-styles'

const outlinedAction = `border ${line} bg-transparent h-8 shrink-0 px-3 text-sm font-medium whitespace-nowrap`

const Provider = (props: ComponentPropsWithRef<typeof Nude.Provider>) => (
	<Nude.Provider
		position='top-center'
		{...props}
		toastOptions={{
			classNames: {
				toast: `${raised} flex w-full max-w-sm items-center gap-3 rounded-bloom p-5 shadow-md`,
				title: displayLabel,
				description: 'text-xs/5 opacity-60',
				actionButton: `${outlinedAction} ml-auto`,
				cancelButton: outlinedAction,
			},
		}}
	/>
)

const show: typeof Nude.show = Nude.show

const Root = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<Nude.Root
		{...props}
		className={cn(raised, 'flex w-full max-w-sm items-center gap-3 rounded-bloom p-5 shadow-md', className)}
	/>
)

const Title = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Title {...props} className={cn(displayLabel, className)} />
)

const Description = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Description {...props} className={cn('text-xs/5 opacity-60', className)} />
)

const Action = ({ className, ...props }: ComponentPropsWithRef<'button'>) => (
	<Nude.Action type='button' {...props} className={cn(outlinedAction, 'ml-auto', className)} />
)

export { Provider, show, Root, Title, Description, Action }
