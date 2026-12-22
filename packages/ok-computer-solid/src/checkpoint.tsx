import { Button, type ButtonProps } from '@journ/nude-solid/button'
import { part } from '@journ/nude-solid/part'
import type { JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { createPartContext } from './lib/part-context.jsx'

type CheckpointContextValue = {
	state: { readonly disabled: boolean }
	actions: { restore: () => void }
}
type CheckpointProps = JSX.HTMLAttributes<HTMLDivElement> & { onRestore: () => void; disabled?: boolean }

const { Provider, use: useCheckpoint } = createPartContext<CheckpointContextValue>()

const Root = (props: CheckpointProps): JSX.Element => (
	<Provider
		state={{
			get disabled() {
				return props.disabled ?? false
			},
		}}
		actions={{ restore: () => props.onRestore() }}
	>
		<div {...omit(props, 'onRestore', 'disabled')} data-slot='checkpoint' />
	</Provider>
)

const Restore = (props: Omit<ButtonProps, 'onClick'>): JSX.Element => {
	const context = useCheckpoint()
	return (
		<Button
			{...props}
			data-slot='checkpoint-restore'
			disabled={context.state.disabled || props.disabled}
			onClick={() => context.actions.restore()}
		/>
	)
}

const Checkpoint = { Root, Provider, Label: part('span', 'checkpoint-label'), Restore }

export { Checkpoint, useCheckpoint }
export type { CheckpointContextValue, CheckpointProps }
