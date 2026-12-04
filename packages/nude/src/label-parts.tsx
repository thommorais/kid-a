'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import * as RadixLabel from '@radix-ui/react-label'
import { useEffect, useRef, useState, type ComponentPropsWithRef, type JSX, type ReactNode } from 'react'
import { mergeRefs } from './lib/merge-refs'

type ControlState = {
	disabled: boolean
	required: boolean
	invalid: boolean
	readOnly: boolean
}

const idleState: ControlState = { disabled: false, required: false, invalid: false, readOnly: false }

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

const findControl = (label: HTMLLabelElement): HTMLElement | null =>
	label.htmlFor ? document.getElementById(label.htmlFor) : label.querySelector<HTMLElement>(controlSelector)

const isTextControl = (control: HTMLElement): control is HTMLInputElement | HTMLTextAreaElement =>
	control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement

const isFormControl = (control: HTMLElement): control is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement =>
	isTextControl(control) || control instanceof HTMLSelectElement

const readState = (control: HTMLElement | null): ControlState => {
	if (!control) return idleState

	return {
		disabled:
			control.matches(':disabled') ||
			control.hasAttribute('data-disabled') ||
			control.getAttribute('aria-disabled') === 'true',
		required:
			(isFormControl(control) && control.required) ||
			control.getAttribute('aria-required') === 'true' ||
			control.hasAttribute('data-required'),
		invalid: control.getAttribute('aria-invalid') === 'true' || control.hasAttribute('data-invalid'),
		readOnly:
			(isTextControl(control) && control.readOnly) ||
			control.getAttribute('aria-readonly') === 'true' ||
			control.hasAttribute('data-readonly'),
	}
}

const sameState = (a: ControlState, b: ControlState): boolean =>
	a.disabled === b.disabled && a.required === b.required && a.invalid === b.invalid && a.readOnly === b.readOnly

/** Reads the state of the labelled control and follows its attributes and the user's edits. */
const useControlState = (label: React.RefObject<HTMLLabelElement | null>, htmlFor: string | undefined) => {
	const [state, setState] = useState(idleState)

	useEffect(() => {
		const element = label.current
		if (!element) return

		let control: HTMLElement | null = null
		const sync = () => {
			const next = readState(control)
			setState(previous => (sameState(previous, next) ? previous : next))
		}
		const attributes = new MutationObserver(sync)
		const connect = () => {
			const found = findControl(element)
			if (found !== control) {
				control = found
				attributes.disconnect()
				if (control) attributes.observe(control, { attributes: true, attributeFilter: observedAttributes })
			}
			sync()
		}
		const onFieldEvent = (event: Event) => {
			if (control && event.target === control) sync()
		}

		connect()
		// A control found by id can mount after the label, so the label looks again on the next frame.
		const frame = control ? 0 : requestAnimationFrame(connect)
		const children = new MutationObserver(connect)
		if (!htmlFor) children.observe(element, { childList: true, subtree: true })
		window.addEventListener('input', onFieldEvent)
		window.addEventListener('change', onFieldEvent)
		window.addEventListener('focusout', onFieldEvent)
		window.addEventListener('invalid', onFieldEvent, true)

		return () => {
			cancelAnimationFrame(frame)
			attributes.disconnect()
			children.disconnect()
			window.removeEventListener('input', onFieldEvent)
			window.removeEventListener('change', onFieldEvent)
			window.removeEventListener('focusout', onFieldEvent)
			window.removeEventListener('invalid', onFieldEvent, true)
		}
	}, [label, htmlFor])

	return state
}

const flag = (on: boolean) => (on ? '' : undefined)

/** A label that mirrors its control's state as `data-disabled`, `data-required`, `data-invalid` and `data-readonly`. */
const Root = ({ htmlFor, ref, ...props }: ComponentPropsWithRef<typeof RadixLabel.Root>): JSX.Element => {
	const label = useRef<HTMLLabelElement>(null)
	const state = useControlState(label, htmlFor)

	return (
		<LabelContext value={{ state }}>
			<RadixLabel.Root
				data-slot='label'
				htmlFor={htmlFor}
				ref={mergeRefs(label, ref)}
				data-disabled={flag(state.disabled)}
				data-required={flag(state.required)}
				data-invalid={flag(state.invalid)}
				data-readonly={flag(state.readOnly)}
				{...props}
			/>
		</LabelContext>
	)
}

type IndicatorProps = ComponentPropsWithRef<'span'> & {
	/** `required` shows for a required control. `optional` shows for a control that is not required. */
	when: 'required' | 'optional'
}

/** A mark such as `*` or "Optional". Hidden from assistive tech, which reads the required state from the control. */
const Indicator = ({ when, ...props }: IndicatorProps): ReactNode => {
	const { state } = useLabel()
	if (state.required !== (when === 'required')) return null

	return <span data-slot='label-indicator' data-indicator={when} aria-hidden {...props} />
}

export { Root, Indicator }
export type { ControlState, IndicatorProps }
