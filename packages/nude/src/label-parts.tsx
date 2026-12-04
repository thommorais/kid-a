'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import * as RadixLabel from '@radix-ui/react-label'
import {
	useCallback,
	useEffect,
	useState,
	useSyncExternalStore,
	type ComponentPropsWithRef,
	type JSX,
	type ReactNode,
} from 'react'
import { useMergedRef } from './lib/merge-refs'

type ControlFlag = 'disabled' | 'required' | 'invalid' | 'readonly'

type ControlState = Record<ControlFlag, boolean>

const [LabelContext, useLabel] = createRequiredContext<{ state: ControlState }>('Label.Root')

const controlSelector =
	'input:not([type="hidden"]), textarea, select, button, meter, output, progress, [role="checkbox"], [role="switch"], [role="radio"], [role="combobox"], [role="slider"]'

const observedAttributes = [
	'disabled',
	'required',
	'readonly',
	'aria-disabled',
	'aria-required',
	'aria-invalid',
	'aria-readonly',
	'data-disabled',
	'data-required',
	'data-invalid',
	'data-readonly',
]

const fieldEvents = ['input', 'change', 'focusout', 'invalid'] as const

const isTextControl = (control: HTMLElement): control is HTMLInputElement | HTMLTextAreaElement =>
	control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement

const isFormControl = (control: HTMLElement): control is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement =>
	isTextControl(control) || control instanceof HTMLSelectElement

const flagReaders: Record<ControlFlag, (control: HTMLElement) => boolean> = {
	disabled: control =>
		control.matches(':disabled') ||
		control.hasAttribute('data-disabled') ||
		control.getAttribute('aria-disabled') === 'true',
	required: control =>
		(isFormControl(control) && control.required) ||
		control.getAttribute('aria-required') === 'true' ||
		control.hasAttribute('data-required'),
	invalid: control => control.getAttribute('aria-invalid') === 'true' || control.hasAttribute('data-invalid'),
	readonly: control =>
		(isTextControl(control) && control.readOnly) ||
		control.getAttribute('aria-readonly') === 'true' ||
		control.hasAttribute('data-readonly'),
}

const flags = Object.keys(flagReaders) as ControlFlag[]

const readFlags = (control: HTMLElement | null): string =>
	control ? flags.filter(flag => flagReaders[flag](control)).join(' ') : ''

const toState = (snapshot: string): ControlState => {
	const active = new Set(snapshot.split(' '))
	return Object.fromEntries(flags.map(flag => [flag, active.has(flag)])) as ControlState
}

const findControl = (label: HTMLLabelElement): HTMLElement | null =>
	label.htmlFor ? label.ownerDocument.getElementById(label.htmlFor) : label.querySelector<HTMLElement>(controlSelector)

const useControl = (label: HTMLLabelElement | null, htmlFor: string | undefined): HTMLElement | null => {
	const [control, setControl] = useState<HTMLElement | null>(null)

	useEffect(() => {
		if (!label) return

		const connect = () => setControl(findControl(label))
		const frame = requestAnimationFrame(connect)
		const children = new MutationObserver(connect)
		if (!htmlFor) children.observe(label, { childList: true, subtree: true })
		connect()

		return () => {
			cancelAnimationFrame(frame)
			children.disconnect()
		}
	}, [label, htmlFor])

	return control
}

const useControlState = (control: HTMLElement | null): ControlState => {
	const subscribe = useCallback(
		(notify: () => void) => {
			if (!control) return () => {}

			const attributes = new MutationObserver(notify)
			const onFieldEvent = (event: Event) => {
				if (event.target === control) notify()
			}
			attributes.observe(control, { attributes: true, attributeFilter: observedAttributes })
			for (const name of fieldEvents) window.addEventListener(name, onFieldEvent, true)

			return () => {
				attributes.disconnect()
				for (const name of fieldEvents) window.removeEventListener(name, onFieldEvent, true)
			}
		},
		[control],
	)

	const snapshot = useSyncExternalStore(
		subscribe,
		() => readFlags(control),
		() => '',
	)

	return toState(snapshot)
}

const flag = (on: boolean) => (on ? '' : undefined)

const Root = ({ htmlFor, ref, ...props }: ComponentPropsWithRef<typeof RadixLabel.Root>): JSX.Element => {
	const [label, setLabel] = useState<HTMLLabelElement | null>(null)
	const state = useControlState(useControl(label, htmlFor))

	return (
		<LabelContext value={{ state }}>
			<RadixLabel.Root
				data-slot='label'
				htmlFor={htmlFor}
				ref={useMergedRef(setLabel, ref)}
				data-disabled={flag(state.disabled)}
				data-required={flag(state.required)}
				data-invalid={flag(state.invalid)}
				data-readonly={flag(state.readonly)}
				{...props}
			/>
		</LabelContext>
	)
}

type IndicatorProps = ComponentPropsWithRef<'span'> & {
	when: 'required' | 'optional'
}

const Indicator = ({ when, ...props }: IndicatorProps): ReactNode => {
	const { state } = useLabel()
	if (state.required !== (when === 'required')) return null

	return <span data-slot='label-indicator' data-indicator={when} aria-hidden {...props} />
}

export { Root, Indicator }
export type { ControlState, IndicatorProps }
