'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import * as Popover from '@journ/nude/popover-parts'
import { usagePercent } from '@journ/ok-computer-core/rules'
import type { ComponentProps, ComponentPropsWithRef, JSX } from 'react'

type ContextUsageValue = { state: { used: number; limit: number; percent: number } }
type RootProps = ComponentProps<typeof Popover.Root> & { used: number; limit: number }

const [UsageContext, useUsageContext] = createRequiredContext<ContextUsageValue>('Context.Root')
const useContextUsage: () => ContextUsageValue = useUsageContext

/** Context window usage. */
const Root = ({ used, limit, ...props }: RootProps): JSX.Element => (
	<UsageContext value={{ state: { used, limit, percent: usagePercent(used, limit) } }}>
		<Popover.Root {...props} />
	</UsageContext>
)

const Trigger = (props: ComponentPropsWithRef<typeof Popover.Trigger>): JSX.Element => (
	<Popover.Trigger data-slot='context-trigger' {...props} />
)
const Content: typeof Popover.Content = Popover.Content

const Meter = (props: Omit<ComponentPropsWithRef<'progress'>, 'value' | 'max'>): JSX.Element => {
	const { percent } = useContextUsage().state
	return <progress aria-label='Context used' data-slot='context-meter' {...props} value={percent} max={100} />
}

export { Content, Meter, Root, Trigger, useContextUsage }
export type { ContextUsageValue, RootProps }
