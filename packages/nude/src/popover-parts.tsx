'use client'

import * as RadixPopover from '@radix-ui/react-popover'
import type { ComponentPropsWithRef } from 'react'

const Root = RadixPopover.Root
const Trigger = RadixPopover.Trigger
const Close = RadixPopover.Close

const Content = (props: ComponentPropsWithRef<typeof RadixPopover.Content>) => (
	<RadixPopover.Portal>
		<RadixPopover.Content data-slot='popover-content' {...props} />
	</RadixPopover.Portal>
)

export { Root, Trigger, Close, Content }
