'use client'

import * as RadixTooltip from '@radix-ui/react-tooltip'
import type { Styled } from './styled'

const Provider: typeof RadixTooltip.Provider = RadixTooltip.Provider

/** Includes its own provider so a tooltip works without extra setup. */
const Root: Styled<typeof RadixTooltip.Root> = ({ delayDuration = 300, ...props }) => (
	<RadixTooltip.Provider delayDuration={delayDuration}>
		<RadixTooltip.Root {...props} />
	</RadixTooltip.Provider>
)

const Trigger: typeof RadixTooltip.Trigger = RadixTooltip.Trigger

const Content: Styled<typeof RadixTooltip.Content> = props => (
	<RadixTooltip.Portal>
		<RadixTooltip.Content data-slot='tooltip-content' {...props} />
	</RadixTooltip.Portal>
)

export { Provider, Root, Trigger, Content }
