import { Control, Count, Frame, Max, Provider, Root } from './character-count-parts'

const CharacterCount: {
	Provider: typeof Provider
	Root: typeof Root
	Frame: typeof Frame
	Control: typeof Control
	Count: typeof Count
	Max: typeof Max
} = { Provider, Root, Frame, Control, Count, Max }

export { CharacterCount }
export { useCharacterCount } from './character-count-parts'
export type { CharacterCountContextValue, RootProps as CharacterCountProps } from './character-count-parts'
