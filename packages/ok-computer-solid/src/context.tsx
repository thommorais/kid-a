import { usagePercent } from '@journ/ok-computer-core/rules'
import { Popover, type PopoverProps } from '@journ/nude-solid/popover'
import type { JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { createPartContext } from './lib/part-context.jsx'

type ContextUsageValue = { state: { readonly used: number; readonly limit: number; readonly percent: number } }
type ContextProps = PopoverProps & { used: number; limit: number }

const { Provider, use: useContextUsage } = createPartContext<ContextUsageValue>()

/** Context window usage. The percent stays between 0 and 100, and a zero limit counts as no usage. */
const Root = (props: ContextProps): JSX.Element => (
	<Provider
		state={{
			get used() {
				return props.used
			},
			get limit() {
				return props.limit
			},
			get percent() {
				return usagePercent(props.used, props.limit)
			},
		}}
	>
		<Popover.Root open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
			{props.children}
		</Popover.Root>
	</Provider>
)

const Meter = (props: Omit<JSX.ProgressHTMLAttributes<HTMLProgressElement>, 'value' | 'max'>): JSX.Element => {
	const context = useContextUsage()
	return (
		<progress
			{...omit(props)}
			aria-label={props['aria-label'] ?? 'Context used'}
			data-slot='context-meter'
			value={context.state.percent}
			max={100}
		/>
	)
}

const Context = { Root, Provider, Trigger: Popover.Trigger, Content: Popover.Content, Meter }

export { Context, useContextUsage }
export type { ContextProps, ContextUsageValue }
