'use client'

import * as Nude from '@journ/nude/popover-parts'
import type { Styled } from '@journ/nude/styled'
import { cn } from './lib/cn'
import { floatingCard } from './lib/overlay'
import { usePopEnter } from './lib/use-enter'

const Root: typeof Nude.Root = Nude.Root
const Trigger: typeof Nude.Trigger = Nude.Trigger
const Close: typeof Nude.Close = Nude.Close

const Content: Styled<typeof Nude.Content> = ({ className, ...props }) => {
	const panel = usePopEnter()

	return <Nude.Content ref={panel} sideOffset={8} {...props} className={cn(floatingCard, className)} />
}

export { Root, Trigger, Close, Content }
