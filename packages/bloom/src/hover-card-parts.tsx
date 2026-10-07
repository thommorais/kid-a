'use client'

import * as Nude from '@journ/nude/hover-card-parts'
import { cn } from './lib/cn'
import { floatingCard } from './lib/overlay'
import { usePopEnter } from './lib/use-enter'
import type { Styled } from '@journ/nude/styled'

const Root: typeof Nude.Root = Nude.Root
const Trigger: typeof Nude.Trigger = Nude.Trigger

const Content: Styled<typeof Nude.Content> = ({ className, ...props }) => {
	const panel = usePopEnter(160)

	return <Nude.Content ref={panel} sideOffset={8} {...props} className={cn(floatingCard, className)} />
}

export { Root, Trigger, Content }
