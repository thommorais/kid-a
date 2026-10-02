'use client'

import * as RadixTooltip from '@radix-ui/react-tooltip'
import type { ComponentPropsWithRef } from 'react'

const Provider = RadixTooltip.Provider

/** Includes its own provider so a tooltip works without extra setup. */
const Root = ({ delayDuration = 300, ...props }: ComponentPropsWithRef<typeof RadixTooltip.Root>) => (
	<RadixTooltip.Provider delayDuration={delayDuration}>
		<RadixTooltip.Root {...props} />
	</RadixTooltip.Provider>
)

const Trigger = RadixTooltip.Trigger

const Content = (props: ComponentPropsWithRef<typeof RadixTooltip.Content>) => (
	<RadixTooltip.Portal>
		<RadixTooltip.Content data-slot='tooltip-content' {...props} />
	</RadixTooltip.Portal>
)

export { Provider, Root, Trigger, Content }
