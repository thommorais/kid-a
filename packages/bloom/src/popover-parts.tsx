'use client'

import * as Nude from '@journ/nude/popover-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { floatingCard } from './lib/overlay'
import { usePopEnter } from './lib/use-enter'

const Root = Nude.Root
const Trigger = Nude.Trigger
const Close = Nude.Close

const Content = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Content>) => {
	const panel = usePopEnter()

	return <Nude.Content ref={panel} sideOffset={8} {...props} className={cn(floatingCard, className)} />
}

export { Root, Trigger, Close, Content }
