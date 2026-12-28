import { createArtScene, type Art, type ArtSettings, type ArtStore } from '@journ/reckoner-core'
import { useCallback, useEffect, useImperativeHandle, useState, type ComponentProps, type ReactElement } from 'react'
import { useShaderCanvas } from './use-shader-canvas'

type ArtProps<Settings extends ArtSettings> = ComponentProps<'canvas'> &
	Partial<Settings> & {
		readonly store?: ArtStore<Settings>
	}

const splitProps = <Settings extends ArtSettings>(
	defaults: Settings,
	props: ArtProps<Settings>,
): [Settings, Record<string, unknown>] => {
	const { store: _store, ref: _ref, ...restProps } = props
	const given: Readonly<Record<string, unknown>> = restProps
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
		const [source] = useState(() => createArtScene(art))
		const [webgl, setWebgl] = useState(false)
		const fallback = useCallback(() => setWebgl(true), [])
		useEffect(() => source.connect(settings, props.store), [source, settings, props.store])
		const ref = useShaderCanvas(art.shader, source, webgl ? undefined : fallback)
		useImperativeHandle(props.ref, () => ref.current!, [ref, webgl])
		return <canvas key={webgl ? 'webgl' : 'auto'} ref={ref} aria-hidden {...canvasProps} />
	}
	return Object.assign(Component, { displayName: art.name })
}

export { createArtComponent, splitProps }
export type { ArtProps }
