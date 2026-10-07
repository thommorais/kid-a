'use client'

import * as Nude from '@journ/nude/collapsible-parts'
import { cn } from './lib/cn'
import { useExpand } from './lib/use-enter'
import type { Styled } from '@journ/nude/styled'

const Root: typeof Nude.Root = Nude.Root
const Trigger: typeof Nude.Trigger = Nude.Trigger

const Content: Styled<typeof Nude.Content> = ({ className, children, ...props }) => {
	const element = useExpand<HTMLDivElement>()

	return (
		<Nude.Content ref={element} {...props} className='overflow-hidden'>
			<div className={cn('py-2', className)}>{children}</div>
		</Nude.Content>
	)
}

export { Root, Trigger, Content }
