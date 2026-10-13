'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useEffect, useRef, useState, type JSX, type ReactNode } from 'react'
import { browserClipboard, type ClipboardPort, type CopyError } from './lib/browser-clipboard'
import type { Styled } from './styled'

type CopyStatus = 'idle' | 'copied' | 'failed'

type CopyFieldContextValue = {
	state: { value: string; status: CopyStatus }
	actions: { copy: () => Promise<void> }
}

const [CopyFieldContext, useCopyFieldContext] = createRequiredContext<CopyFieldContextValue>(
	'CopyField.Provider or CopyField.Root',
)
const useCopyField: () => CopyFieldContextValue = useCopyFieldContext

type ProviderProps = CopyFieldContextValue & { children?: ReactNode }

const Provider = ({ state, actions, children }: ProviderProps): JSX.Element => (
	<CopyFieldContext value={{ state, actions }}>{children}</CopyFieldContext>
)

type RootProps = {
	value: string
	clipboard?: ClipboardPort
	resetAfter?: number
	onCopied?: () => void
	onCopyFailed?: (error: CopyError) => void
	children?: ReactNode
}

const Root = ({
	value,
	clipboard = browserClipboard,
	resetAfter = 2000,
	onCopied,
	onCopyFailed,
	children,
}: RootProps): JSX.Element => {
	const [status, setStatus] = useState<CopyStatus>('idle')
	const reset = useRef<ReturnType<typeof setTimeout>>(undefined)

	useEffect(() => () => clearTimeout(reset.current), [])

	const copy = async () => {
		const result = await clipboard(value)

		clearTimeout(reset.current)
		setStatus(result.ok ? 'copied' : 'failed')
		reset.current = setTimeout(() => setStatus('idle'), resetAfter)

		if (result.ok) onCopied?.()
		else onCopyFailed?.(result.error)
	}

	return (
		<Provider state={{ value, status }} actions={{ copy }}>
			{children}
		</Provider>
	)
}

const Frame: Styled<'div'> = props => <div data-slot='copy-field' data-state={useCopyField().state.status} {...props} />

const Value: Styled<'span'> = ({ children, ...props }) => {
	const { state } = useCopyField()

	return (
		<span data-slot='copy-field-value' {...props}>
			{children ?? state.value}
		</span>
	)
}

const Trigger: Styled<'button'> = ({ onClick, ...props }) => {
	const { state, actions } = useCopyField()

	return (
		<button
			data-slot='copy-field-trigger'
			data-state={state.status}
			type='button'
			{...props}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented) void actions.copy()
			}}
		/>
	)
}

const Copied: Styled<'output'> = ({ children, ...props }) => {
	const { state } = useCopyField()

	return (
		<output data-slot='copy-field-copied' {...props}>
			{state.status === 'copied' ? children : null}
		</output>
	)
}

const Failed: Styled<'output'> = ({ children, ...props }) => {
	const { state } = useCopyField()

	return (
		<output data-slot='copy-field-failed' {...props}>
			{state.status === 'failed' ? children : null}
		</output>
	)
}

export { Copied, Failed, Frame, Provider, Root, Trigger, Value, useCopyField }
export type { CopyFieldContextValue, CopyStatus, RootProps }
