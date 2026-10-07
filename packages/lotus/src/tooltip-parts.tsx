'use client'

import * as Nude from '@journ/nude/tooltip-parts'
import { cn } from './lib/cn'
import { useDropEnter } from './lib/use-enter'
import type { Styled } from '@journ/nude/styled'

const Provider: typeof Nude.Provider = Nude.Provider

const Root: typeof Nude.Root = Nude.Root

const Trigger: typeof Nude.Trigger = Nude.Trigger

const Content: Styled<typeof Nude.Content> = ({ className, ...props }) => {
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

export { Content, Provider, Root, Trigger }
