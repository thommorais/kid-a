'use client'

import type { ReactNode } from 'react'
import type { Styled } from './styled'
import { createRequiredContext } from '@journ/lift/required-context'
import type { ComponentPropsWithRef } from 'react'
import { Button } from './button'
import { part } from './lib/part'
import { visuallyHidden } from './lib/visually-hidden'

type Status = 'idle' | 'pending' | 'complete'
type Announce = Partial<Record<Status, string>>
type ContextValue = {
	state: { status: Status; announce?: Announce }
	actions: Record<string, never>
	meta: Record<string, never>
}
const [Context, useRequired] = createRequiredContext<ContextValue>('SubmitButton.Root')
const useSubmitButton: () => ContextValue = useRequired
const Provider = ({ children, ...value }: ContextValue & { children?: ReactNode }): ReactNode => (
	<Context value={value}>{children}</Context>
)
type RootProps = {
	status?: Status
	/** Text a screen reader hears when the status changes, read from a live region beside the button. */
	announce?: Announce
	children?: ReactNode
}
const Root = ({ status = 'idle', announce, children }: RootProps): ReactNode => (
	<Provider state={{ status, announce }} actions={{}} meta={{}}>
		{children}
	</Provider>
)
const Frame = (props: ComponentPropsWithRef<'button'>): ReactNode => {
	const { state } = useSubmitButton()
	return (
		<>
			<Button
				type='submit'
				{...props}
				data-slot='submit-button'
				data-status={state.status}
				pending={state.status === 'pending'}
			/>
			{state.announce && (
				<span data-slot='submit-button-announcer' role='status' style={visuallyHidden}>
					{state.announce[state.status] ?? ''}
				</span>
			)}
		</>
	)
}
const Status = ({ when, ...props }: ComponentPropsWithRef<'span'> & { when: Status }): ReactNode =>
	useSubmitButton().state.status === when ? <span data-slot='submit-button-status' {...props} /> : null
const Label: Styled<'span'> = part('span', 'submit-button-label')
export { Provider, Root, Frame, Status, Label, useSubmitButton }
export type { Announce as SubmitAnnounce, ContextValue as SubmitButtonContextValue, Status as SubmitStatus }
