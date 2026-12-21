import type { JSX } from '@solidjs/web'
import { For } from 'solid-js'
export type ModelOption = { value: string; label: string; disabled?: boolean }
export type ModelSelectorProps = {
	models: readonly ModelOption[]
	model: string
	onModelChange: (model: string) => void
	efforts?: readonly ModelOption[]
	effort: string
	onEffortChange: (effort: string) => void
	disabled?: boolean
	class?: string
}
const defaults = ['Low', 'Medium', 'High'].map(label => ({ value: label.toLowerCase(), label }))
export const ModelSelector = (props: ModelSelectorProps): JSX.Element => {
	const choices = (options: readonly ModelOption[], value: string) => (
		<For each={options}>
			{option => (
				<option disabled={option.disabled} selected={option.value === value} value={option.value}>
					{option.label}
				</option>
			)}
		</For>
	)
	return (
		<span data-slot='ok-model' class={props.class}>
			<select
				aria-label='Model'
				disabled={props.disabled}
				onChange={event => props.onModelChange(event.currentTarget.value)}
			>
				{choices(props.models, props.model)}
			</select>
			<select
				aria-label='Reasoning effort'
				disabled={props.disabled}
				onChange={event => props.onEffortChange(event.currentTarget.value)}
			>
				{choices(props.efforts ?? defaults, props.effort)}
			</select>
		</span>
	)
}
