'use client'

import * as Nude from '@journ/nude/toast-parts'
import { cn } from './lib/cn'
import { line, raised } from './lib/theme'
import { displayLabel } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const outlinedAction: string = `border ${line} bg-transparent h-8 shrink-0 px-3 text-sm font-medium whitespace-nowrap`

const Provider: Styled<typeof Nude.Provider> = props => (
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

const Root: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Root
		{...props}
		className={cn(raised, 'flex w-full max-w-sm items-center gap-3 rounded-bloom p-5 shadow-md', className)}
	/>
)

const Title: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Title {...props} className={cn(displayLabel, className)} />
)

const Description: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Description {...props} className={cn('text-xs/5 opacity-60', className)} />
)

const Action: Styled<'button'> = ({ className, ...props }) => (
	<Nude.Action type='button' {...props} className={cn(outlinedAction, 'ml-auto', className)} />
)

export { Provider, show, Root, Title, Description, Action }
