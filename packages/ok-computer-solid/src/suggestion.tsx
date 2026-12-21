import { Button, type ButtonProps } from '@journ/nude-solid/button'
import type { JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { createPartContext } from './lib/part-context.jsx'

type SuggestionsContextValue = {
	state: { readonly disabled: boolean }
	actions: { select: (prompt: string) => void }
}
type SuggestionsProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'onSelect'> & {
	onSelect: (prompt: string) => void
	disabled?: boolean
}

const { Provider, use: useSuggestions } = createPartContext<SuggestionsContextValue>()

const Root = (props: SuggestionsProps): JSX.Element => (
	<Provider
		state={{
			get disabled() {
				return props.disabled ?? false
			},
		}}
		actions={{ select: prompt => props.onSelect(prompt) }}
	>
		<div {...omit(props, 'onSelect', 'disabled')} data-slot='suggestions' />
	</Provider>
)

const Item = (props: Omit<ButtonProps, 'onClick'> & { prompt: string }): JSX.Element => {
	const context = useSuggestions()
	return (
		<Button
			{...omit(props, 'prompt', 'children')}
			data-slot='suggestion'
			disabled={context.state.disabled || props.disabled}
			onClick={() => context.actions.select(props.prompt)}
		>
			{props.children ?? props.prompt}
		</Button>
	)
}

const Suggestions = { Root, Provider, Item }

export { Suggestions, useSuggestions }
export type { SuggestionsContextValue, SuggestionsProps }
