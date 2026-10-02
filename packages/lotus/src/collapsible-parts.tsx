'use client'

import * as Nude from '@journ/nude/collapsible-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { useExpand } from './lib/use-enter'

const Root = Nude.Root
const Trigger = Nude.Trigger

const Content = ({ className, children, ...props }: ComponentPropsWithRef<typeof Nude.Content>) => {
	const element = useExpand<HTMLDivElement>()

	return (
		<Nude.Content ref={element} {...props} className='overflow-hidden'>
			<div className={cn('py-2', className)}>{children}</div>
		</Nude.Content>
	)
}

export { Root, Trigger, Content }
