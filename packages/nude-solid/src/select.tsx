import type { JSX } from '@solidjs/web'
import { omit, onSettled } from 'solid-js'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'
import { part } from './part.jsx'
import { createFormReset } from './lib/form-reset.js'

type SelectProps = Omit<JSX.SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'multiple' | 'onChange'> & {
	value?: string
	defaultValue?: string
	onValueChange?: (value: string) => void
	onChange?: JSX.EventHandler<HTMLSelectElement, Event>
}

const Root = (props: SelectProps): JSX.Element => {
	let element: HTMLSelectElement | undefined
	const [value, setValue] = createControllable({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? '',
		onChange: next => props.onValueChange?.(next),
	})
	createFormReset(
		() => element,
		() => {
			setValue(props.defaultValue ?? '')
			onSettled(() => {
				if (element) element.value = value()
			})
		},
	)
	return (
		<select
			{...omit(props, 'defaultValue', 'onValueChange', 'onChange', 'ref')}
			ref={[
				props.ref,
				next => {
					element = next
				},
			]}
			data-slot='select'
			value={value()}
			onChange={event => {
				composeEventHandlers(props.onChange, () => setValue(event.currentTarget.value))(event)
				event.currentTarget.value = value()
			}}
		/>
	)
}

const Item = part('option', 'select-item')
const Group = part('optgroup', 'select-group')
const Select = { Root, Item, Group }

export { Select }
export type { SelectProps }
