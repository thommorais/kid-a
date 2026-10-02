'use client'

import * as Nude from '@journ/nude/toast-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { dim, neutral, raised } from './lib/theme'
import { displayLabel, mutedText } from './lib/text-styles'

const Provider = (props: ComponentPropsWithRef<typeof Nude.Provider>) => (
	<Nude.Provider
		position='top-center'
		{...props}
		toastOptions={{
			classNames: {
				toast: `${raised} flex w-full max-w-sm items-center gap-3 rounded-journ p-4 shadow-lg`,
				title: displayLabel,
				description: mutedText,
				actionButton: `${neutral} ml-auto shrink-0 rounded-full px-3 py-1.5 text-xs whitespace-nowrap`,
				cancelButton: `${dim} shrink-0 rounded-full px-3 py-1.5 text-xs whitespace-nowrap`,
			},
		}}
	/>
)

const show: typeof Nude.show = Nude.show

const Root = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<Nude.Root
		{...props}
		className={cn(raised, 'flex w-full max-w-sm items-center gap-3 rounded-journ p-4 shadow-lg', className)}
	/>
)

const Title = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Title {...props} className={cn(displayLabel, className)} />
)

const Description = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Description {...props} className={cn(mutedText, className)} />
)

const Action = ({ className, ...props }: ComponentPropsWithRef<'button'>) => (
	<Nude.Action
		type='button'
		{...props}
		className={cn(neutral, 'ml-auto shrink-0 rounded-full px-3 py-1.5 text-xs whitespace-nowrap', className)}
	/>
)

export { Provider, show, Root, Title, Description, Action }
