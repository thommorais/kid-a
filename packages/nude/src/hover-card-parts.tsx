'use client'

import * as RadixHoverCard from '@radix-ui/react-hover-card'
import type { Styled } from './styled'

const Root: typeof RadixHoverCard.Root = RadixHoverCard.Root
const Trigger: typeof RadixHoverCard.Trigger = RadixHoverCard.Trigger

const Content: Styled<typeof RadixHoverCard.Content> = props => (
	<RadixHoverCard.Portal>
		<RadixHoverCard.Content data-slot='hover-card-content' {...props} />
	</RadixHoverCard.Portal>
)

export { Root, Trigger, Content }
