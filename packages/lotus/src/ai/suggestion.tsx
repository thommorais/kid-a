import { Item, Root } from './suggestion-parts'

const Suggestions: {
	Root: typeof Root
	Item: typeof Item
} = { Root, Item }

export { Suggestions }
export { useSuggestions } from '@journ/ok-computer/suggestion'
export type { SuggestionsContextValue, SuggestionsProps } from '@journ/ok-computer/suggestion'
