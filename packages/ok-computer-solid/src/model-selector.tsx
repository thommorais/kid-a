import { part } from '@journ/nude-solid/part'
import type { JSX } from '@solidjs/web'
import { For, omit } from 'solid-js'

type ModelOption = { value: string; label: string; disabled?: boolean }
type ModelSelectProps = Omit<JSX.SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange'> & {
	/** Defaults to the low, medium and high reasoning efforts. */
	options?: readonly ModelOption[]
	value: string
	onValueChange: (value: string) => void
}

const defaultEfforts: readonly ModelOption[] = ['Low', 'Medium', 'High'].map(label => ({
	value: label.toLowerCase(),
	label,
}))

const Select = (props: ModelSelectProps): JSX.Element => (
	<select
		{...omit(props, 'options', 'value', 'onValueChange')}
		data-slot='model-selector-select'
		onChange={event => props.onValueChange(event.currentTarget.value)}
	>
		<For each={props.options ?? defaultEfforts}>
			{option => (
				<option disabled={option.disabled} selected={option.value === props.value} value={option.value}>
					{option.label}
				</option>
			)}
		</For>
	</select>
)

const ModelSelector = { Root: part('div', 'model-selector'), Select }

export { defaultEfforts, ModelSelector }
export type { ModelOption, ModelSelectProps }
