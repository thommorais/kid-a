import type { JSX } from '@solidjs/web'
import { For } from 'solid-js'
export type SuggestionProps = { prompt: string; onSelect: (prompt: string) => void; disabled?: boolean; class?: string }
export const Suggestion = (props: SuggestionProps): JSX.Element => (
	<button
		type='button'
		class={'ok-chip ' + (props.class ?? '')}
		disabled={props.disabled}
		onClick={() => props.onSelect(props.prompt)}
	>
		{props.prompt}
	</button>
)
export type SuggestionsProps = Omit<SuggestionProps, 'prompt'> & { prompts: readonly string[] }
export const Suggestions = (props: SuggestionsProps): JSX.Element => (
	<div class={props.class} data-slot='ok-suggestions'>
		<For each={props.prompts}>
			{prompt => <Suggestion prompt={prompt} disabled={props.disabled} onSelect={props.onSelect} />}
		</For>
	</div>
)
