import { Fallback, Placeholder, Root } from './aspect-ratio-parts'

const AspectRatio: {
	Root: typeof Root
	Placeholder: typeof Placeholder
	Fallback: typeof Fallback
} = { Root, Placeholder, Fallback }

export { AspectRatio }
export { parseRatio } from './lib/aspect-ratio'
export type { AspectRatioValue } from './lib/aspect-ratio'
export type { MediaState as AspectRatioMediaState, RootProps as AspectRatioProps } from './aspect-ratio-parts'
