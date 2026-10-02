'use client'

import * as Nude from '@journ/nude/tooltip-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { useDropEnter } from './lib/use-enter'

const Provider = Nude.Provider

/** Includes its own provider so a tooltip works without extra setup. */
const Root = Nude.Root

const Trigger = Nude.Trigger

const Content = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Content>) => {
	const panel = useDropEnter()

	return (
		<Nude.Content
			ref={panel}
			sideOffset={8}
			{...props}
			className={cn(
				'z-50 max-w-60 rounded-full bg-journ-ink px-3 py-1.5 text-xs/4 text-journ-paper shadow-lg',
				className,
			)}
		/>
	)
}

export { Provider, Root, Trigger, Content }
