'use client'

import * as Nude from '@journ/nude/tooltip-parts'
import { cn } from './lib/cn'
import { raised } from './lib/theme'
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
			className={cn(raised, 'z-50 max-w-60 px-3 py-1.5 text-sm/5 shadow-md', className)}
		/>
	)
}

export { Content, Provider, Root, Trigger }
