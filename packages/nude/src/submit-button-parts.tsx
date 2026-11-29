'use client'

import type { ReactNode } from 'react'
import type { Styled } from './styled'
import { createRequiredContext } from '@journ/lift/required-context'
import type { ComponentPropsWithRef } from 'react'
import { Button } from './button'
import { part } from './lib/part'

type Status = 'idle' | 'pending' | 'complete'
type ContextValue = { state: { status: Status }; actions: Record<string, never>; meta: Record<string, never> }
const [Context, useRequired] = createRequiredContext<ContextValue>('SubmitButton.Root')
const useSubmitButton: () => ContextValue = useRequired
const Provider = ({ children, ...value }: ContextValue & { children?: ReactNode }): ReactNode => (
	<Context value={value}>{children}</Context>
)
const Root = ({ status = 'idle', children }: { status?: Status; children?: ReactNode }): ReactNode => (
	<Provider state={{ status }} actions={{}} meta={{}}>
		{children}
	</Provider>
)
const Frame = (props: ComponentPropsWithRef<'button'>): ReactNode => {
	const { state } = useSubmitButton()
	return (
		<Button
			type='submit'
			{...props}
			data-slot='submit-button'
			data-status={state.status}
			pending={state.status === 'pending'}
		/>
	)
}
const Status = ({ when, ...props }: ComponentPropsWithRef<'span'> & { when: Status }): ReactNode =>
	useSubmitButton().state.status === when ? <span data-slot='submit-button-status' {...props} /> : null
const Label: Styled<'span'> = part('span', 'submit-button-label')
export { Provider, Root, Frame, Status, Label, useSubmitButton }
export type { ContextValue as SubmitButtonContextValue, Status as SubmitStatus }
