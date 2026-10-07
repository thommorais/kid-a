'use client'

import * as RadixPopover from '@radix-ui/react-popover'
import type { Styled } from './styled'

const Root: typeof RadixPopover.Root = RadixPopover.Root
const Trigger: typeof RadixPopover.Trigger = RadixPopover.Trigger
const Close: typeof RadixPopover.Close = RadixPopover.Close

const Content: Styled<typeof RadixPopover.Content> = props => (
	<RadixPopover.Portal>
		<RadixPopover.Content data-slot='popover-content' {...props} />
	</RadixPopover.Portal>
)

export { Root, Trigger, Close, Content }
