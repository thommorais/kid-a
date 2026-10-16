import type { ComponentProps } from 'react'
import type { Appearance, DrawCall, Shader, Uniforms } from './shader'

type ArtTransition = {
	/** Duration in seconds. Applies to animated art only. */
	readonly duration: number
	readonly uniforms: readonly string[]
	/** Uniform holding the fractional number of visible instances. */
	readonly instances?: string
}

type ArtSettings = { readonly appearance: Appearance }

type Art<Settings extends ArtSettings, Kind = Shader> = {
	readonly name: string
	readonly shader: Kind
	readonly defaults: Settings
	readonly uniforms: (settings: Settings) => Uniforms
	readonly draw: (settings: Settings) => DrawCall
	readonly transition?: ArtTransition
}

type ArtProps<Settings extends ArtSettings> = ComponentProps<'canvas'> & {
	readonly [Key in keyof Settings]?: Settings[Key]
} & {
	/** Store values override settings props. The canvas subscribes without rendering React. */
	readonly store?: ArtStore<Settings>
}

/** Only reading and subscribing are needed, so a store can contain any subset of settings. */
type ArtStore<Settings> = {
	readonly getState: () => Readonly<Partial<Settings>>
	readonly subscribe: (listener: () => void) => () => void
}

export type { Art, ArtProps, ArtSettings, ArtStore, ArtTransition }
