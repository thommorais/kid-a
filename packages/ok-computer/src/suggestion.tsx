import { Item, Root, useSuggestions } from './suggestion-parts'

const Suggestions: {
	Root: typeof Root
	Item: typeof Item
} = { Root, Item }

export { Suggestions, useSuggestions }
export type { RootProps as SuggestionsProps, SuggestionsContextValue } from './suggestion-parts'
