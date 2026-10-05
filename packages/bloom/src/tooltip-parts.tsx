'use client'

import * as Nude from '@journ/nude/tooltip-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { raised } from './lib/theme'
import { useDropEnter } from './lib/use-enter'

const Provider = Nude.Provider

const Root = Nude.Root

const Trigger = Nude.Trigger

const Content = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Content>) => {
	const panel = useDropEnter()

	return (
		<Nude.Content
			ref={panel}
			sideOffset={8}
			{...props}
			className={cn(raised, 'z-50 max-w-60 px-3 py-1.5 text-sm/5 shadow-md', className)}
		/>
	)
}

export { Content, Provider, Root, Trigger }
