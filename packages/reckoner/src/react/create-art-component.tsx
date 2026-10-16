import { useEffect, useState, type ReactElement, type RefObject } from 'react'
import { createArtScene } from '../application/art-scene'
import type { Art, ArtProps, ArtSettings } from '../domain/art'
import type { WgslShader } from '../domain/shader'
import type { SceneSource } from '../ports'
import { useGpuCanvas } from './use-gpu-canvas'
import { useShaderCanvas } from './use-shader-canvas'

const splitProps = <Settings extends ArtSettings>(
	defaults: Settings,
	props: ArtProps<Settings>,
): [Settings, Record<string, unknown>] => {
	const { store: _store, ...restProps } = props
	const given: Readonly<Record<string, unknown>> = restProps
	const keys = Object.keys(defaults)
	const settings = Object.fromEntries(keys.map(key => [key, given[key] ?? defaults[key as keyof Settings]]))
	const rest = Object.fromEntries(Object.entries(given).filter(([key]) => !keys.includes(key)))
	return [settings as Settings, rest]
}

type CanvasHook<Kind> = (shader: Kind, source: SceneSource) => RefObject<HTMLCanvasElement | null>

const build = <Settings extends ArtSettings, Kind>(
	art: Art<Settings, Kind>,
	useCanvas: CanvasHook<Kind>,
): ((props: ArtProps<Settings>) => ReactElement) => {
	const Component = (props: ArtProps<Settings>): ReactElement => {
		const [settings, canvasProps] = splitProps(art.defaults, props)
		const [source] = useState(() => createArtScene(art))
		useEffect(() => source.connect(settings, props.store), [source, settings, props.store])
		const ref = useCanvas(art.shader, source)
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
