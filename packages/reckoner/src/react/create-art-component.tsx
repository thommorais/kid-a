import type { ReactElement } from 'react'
import type { Art, ArtProps, ArtSettings } from '../domain/art'
import { useShaderCanvas } from './use-shader-canvas'

const splitProps = <Settings extends ArtSettings>(
	defaults: Settings,
	props: ArtProps<Settings>,
): [Settings, Record<string, unknown>] => {
	const given: Readonly<Record<string, unknown>> = props
	const keys = Object.keys(defaults)
	const settings = Object.fromEntries(keys.map(key => [key, given[key] ?? defaults[key as keyof Settings]]))
	const rest = Object.fromEntries(Object.entries(given).filter(([key]) => !keys.includes(key)))
	return [settings as Settings, rest]
}

const createArtComponent = <Settings extends ArtSettings>(
	art: Art<Settings>,
): ((props: ArtProps<Settings>) => ReactElement) => {
	const Component = (props: ArtProps<Settings>): ReactElement => {
		const [settings, canvasProps] = splitProps(art.defaults, props)
		const ref = useShaderCanvas(art.shader, art.uniforms(settings), art.draw(settings))
		return <canvas ref={ref} aria-hidden {...canvasProps} />
	}
	return Object.assign(Component, { displayName: art.name })
}

export { createArtComponent, splitProps }
