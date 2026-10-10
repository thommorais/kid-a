import type { ReactElement, RefObject } from 'react'
import type { Art, ArtProps, ArtSettings } from '../domain/art'
import type { DrawCall, Uniforms, WgslShader } from '../domain/shader'
import { useGpuCanvas } from './use-gpu-canvas'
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

type CanvasHook<Kind> = (shader: Kind, uniforms: Uniforms, call: DrawCall) => RefObject<HTMLCanvasElement | null>

const build = <Settings extends ArtSettings, Kind>(
	art: Art<Settings, Kind>,
	useCanvas: CanvasHook<Kind>,
): ((props: ArtProps<Settings>) => ReactElement) => {
	const Component = (props: ArtProps<Settings>): ReactElement => {
		const [settings, canvasProps] = splitProps(art.defaults, props)
		const ref = useCanvas(art.shader, art.uniforms(settings), art.draw(settings))
		return <canvas ref={ref} aria-hidden {...canvasProps} />
	}
	return Object.assign(Component, { displayName: art.name })
}

const createArtComponent = <Settings extends ArtSettings>(
	art: Art<Settings>,
): ((props: ArtProps<Settings>) => ReactElement) => build(art, useShaderCanvas)

const createGpuArtComponent = <Settings extends ArtSettings>(
	art: Art<Settings, WgslShader>,
): ((props: ArtProps<Settings>) => ReactElement) => build(art, useGpuCanvas)

export { createArtComponent, createGpuArtComponent, splitProps }
