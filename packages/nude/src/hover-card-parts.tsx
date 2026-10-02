'use client'

import * as RadixHoverCard from '@radix-ui/react-hover-card'
import type { ComponentPropsWithRef } from 'react'

const Root = RadixHoverCard.Root
const Trigger = RadixHoverCard.Trigger

const Content = (props: ComponentPropsWithRef<typeof RadixHoverCard.Content>) => (
	<RadixHoverCard.Portal>
		<RadixHoverCard.Content data-slot='hover-card-content' {...props} />
	</RadixHoverCard.Portal>
)

export { Root, Trigger, Content }
