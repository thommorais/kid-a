import type { ComponentProps } from 'react'
import type { Appearance, DrawCall, Shader, Uniforms } from './shader'

type ArtSettings = { readonly appearance: Appearance }

type Art<Settings extends ArtSettings, Kind = Shader> = {
	readonly name: string
	readonly shader: Kind
	readonly defaults: Settings
	readonly uniforms: (settings: Settings) => Uniforms
	readonly draw: (settings: Settings) => DrawCall
}

type ArtProps<Settings extends ArtSettings> = ComponentProps<'canvas'> & {
	readonly [Key in keyof Settings]?: Settings[Key]
}

export type { Art, ArtProps, ArtSettings }
