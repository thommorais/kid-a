import type { JSX } from '@solidjs/web'
import { Show, createContext, useContext, omit, type ParentProps } from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { part } from './part.jsx'

type SubmitStatus = 'idle' | 'pending' | 'complete'
type SubmitButtonContextValue = {
	state: { readonly status: SubmitStatus }
	actions: Record<string, never>
	meta: Record<string, never>
}
const Context = createContext<SubmitButtonContextValue>()
const useSubmitButton = (): SubmitButtonContextValue => useContext(Context)
const Provider = (props: ParentProps<SubmitButtonContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)
const Root = (props: ParentProps<{ status?: SubmitStatus }>): JSX.Element => (
	<Provider
		state={{
			get status() {
				return props.status ?? 'idle'
			},
		}}
		actions={{}}
		meta={{}}
	>
		{props.children}
	</Provider>
)
const Frame = (props: ButtonProps): JSX.Element => {
	const context = useSubmitButton()
	return (
		<Button
			type='submit'
			{...props}
			data-slot='submit-button'
			data-status={context.state.status}
			pending={context.state.status === 'pending'}
		/>
	)
}
const Status = (props: JSX.HTMLAttributes<HTMLSpanElement> & { when: SubmitStatus }): JSX.Element => {
	const context = useSubmitButton()
	return (
		<Show when={context.state.status === props.when}>
			<span {...omit(props, 'when')} data-slot='submit-button-status' />
		</Show>
	)
}
const Label = part('span', 'submit-button-label')
const SubmitButton = { Root, Provider, Frame, Status, Label }
export { SubmitButton, useSubmitButton }
export type { SubmitStatus, SubmitButtonContextValue }
