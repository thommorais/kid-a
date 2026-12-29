import { prefersReducedMotion } from '@journ/lift-solid/prefers-reduced-motion'
import { createArtScene, mountArt, type Art, type ArtSettings, type ArtStore } from '@journ/reckoner-core'
import type { JSX } from '@solidjs/web'
import { createEffect, createSignal, omit, onSettled, Show } from 'solid-js'

type ArtProps<Settings extends ArtSettings> = JSX.IntrinsicElements['canvas'] &
	Partial<Settings> & {
		readonly store?: ArtStore<Settings>
	}

const createArtComponent = <Settings extends ArtSettings>(art: Art<Settings>) => {
	const keys = Object.keys(art.defaults) as (keyof Settings)[]
	const Component = (props: ArtProps<Settings>): JSX.Element => {
		const [backend, setBackend] = createSignal<'auto' | 'webgl'>('auto')
		const source = createArtScene(art)
		const canvasProps = omit(props, 'store', 'ref', ...keys)
		createEffect(
			() => {
				const given: Partial<Settings> = props
				const settings = { ...art.defaults }
				for (const key of keys) settings[key] = given[key] ?? art.defaults[key]
				return { settings, store: props.store }
			},
			({ settings, store }) => source.connect(settings, store),
		)
		return (
			<Show when={backend()} keyed>
				{mode => {
					let canvas: HTMLCanvasElement
					const fallback = mode === 'auto' ? () => setBackend('webgl') : undefined
					onSettled(() => mountArt(canvas, art.shader, source, prefersReducedMotion, fallback))
					return (
						<canvas
							aria-hidden='true'
							{...canvasProps}
							ref={[
								element => {
									canvas = element
								},
								props.ref,
							]}
						/>
					)
				}}
			</Show>
		)
	}
	return Object.assign(Component, { displayName: art.name })
}

export { createArtComponent }
export type { ArtProps }
