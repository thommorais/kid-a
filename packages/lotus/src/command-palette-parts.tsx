'use client'

import * as Nude from '@journ/nude/command-palette-parts'
import type { ComponentPropsWithRef } from 'react'
import { Content as DialogContent, Title as DialogTitle } from './dialog-parts'
import { cn } from './lib/cn'
import { displayTitle } from './lib/text-styles'

const { Root, Trigger } = Nude

type RootProps = Nude.RootProps

type ContentProps = ComponentPropsWithRef<typeof DialogContent> & {
	/** Read by screen readers only. */
	title?: string
}

const Content = ({ title = 'Command palette', className, children, ...props }: ContentProps) => (
	<DialogContent aria-describedby={undefined} {...props} className={cn('p-3', className)}>
		<DialogTitle className={cn(displayTitle, 'sr-only')}>{title}</DialogTitle>
		{children}
	</DialogContent>
)

export { Root, Trigger, Content }
export type { RootProps }
