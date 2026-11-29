import type { JSX } from '@solidjs/web'
import { Show, createContext, useContext, omit, type ParentProps } from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { part } from './part.jsx'

type SubmitStatus = 'idle' | 'pending' | 'complete'
type SubmitAnnounce = Partial<Record<SubmitStatus, string>>
type SubmitButtonContextValue = {
	state: { readonly status: SubmitStatus; readonly announce?: SubmitAnnounce }
	actions: Record<string, never>
	meta: Record<string, never>
}
const Context = createContext<SubmitButtonContextValue>()
const useSubmitButton = (): SubmitButtonContextValue => useContext(Context)
const Provider = (props: ParentProps<SubmitButtonContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)
const visuallyHidden =
	'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0'
const Root = (
	props: ParentProps<{
		status?: SubmitStatus
		/** Text a screen reader hears when the status changes, read from a live region beside the button. */
		announce?: SubmitAnnounce
	}>,
): JSX.Element => (
	<Provider
		state={{
			get status() {
				return props.status ?? 'idle'
			},
			get announce() {
				return props.announce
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
		<>
			<Button
				type='submit'
				{...props}
				data-slot='submit-button'
				data-status={context.state.status}
				pending={context.state.status === 'pending'}
			/>
			<Show when={context.state.announce}>
				<span data-slot='submit-button-announcer' role='status' style={visuallyHidden}>
					{context.state.announce?.[context.state.status] ?? ''}
				</span>
			</Show>
		</>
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
export type { SubmitAnnounce, SubmitStatus, SubmitButtonContextValue }
