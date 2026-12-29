'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { Button } from '@journ/nude/button'
import type { ComponentPropsWithRef, JSX } from 'react'
import type { ActionProps } from './lib/button-props'

type SuggestionsContextValue = { state: { disabled: boolean }; actions: { select: (prompt: string) => void } }
type RootProps = Omit<ComponentPropsWithRef<'div'>, 'onSelect'> & {
	onSelect: (prompt: string) => void
	disabled?: boolean
}
type ItemProps = ActionProps & { prompt: string }

const [SuggestionsContext, useSuggestionsContext] = createRequiredContext<SuggestionsContextValue>('Suggestions.Root')
const useSuggestions: () => SuggestionsContextValue = useSuggestionsContext

const Root = ({ onSelect, disabled = false, ...props }: RootProps): JSX.Element => (
	<SuggestionsContext value={{ state: { disabled }, actions: { select: onSelect } }}>
		<div data-slot='suggestions' {...props} />
	</SuggestionsContext>
)

const Item = ({ prompt, disabled, children, ...props }: ItemProps): JSX.Element => {
	const { state, actions } = useSuggestions()
	return (
		<Button
			data-slot='suggestion'
			{...props}
			disabled={state.disabled || disabled}
			onClick={() => actions.select(prompt)}
		>
			{children ?? prompt}
		</Button>
	)
}

export { Item, Root, useSuggestions }
export type { ItemProps, RootProps, SuggestionsContextValue }
