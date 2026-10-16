import type { Art, ArtSettings, ArtStore } from '../domain/art'
import type { SceneSource, Unsubscribe } from '../ports'

type ArtScene<Settings> = SceneSource & {
	readonly connect: (settings: Settings, store?: ArtStore<Settings>) => Unsubscribe
}

/** Holds committed settings outside React. One store assignment produces one effective scene change. */
const createArtScene = <Settings extends ArtSettings, Kind>(art: Art<Settings, Kind>): ArtScene<Settings> => {
	let settings = art.defaults
	let scene = { uniforms: art.uniforms(settings), call: art.draw(settings) }
	const listeners = new Set<() => void>()
	return {
		transition: art.transition,
		getScene: () => scene,
		subscribe: listener => {
			listeners.add(listener)
			return () => {
				listeners.delete(listener)
			}
		},
		connect: (props, store) => {
			const refresh = () => {
				const values = store?.getState()
				const keys = Object.keys(art.defaults) as (keyof Settings)[]
				const next = { ...props }
				for (const key of keys) next[key] = values?.[key] ?? props[key]
				if (keys.every(key => Object.is(settings[key], next[key]))) return
				settings = next
				scene = { uniforms: art.uniforms(settings), call: art.draw(settings) }
				for (const listener of listeners) listener()
			}
			const unsubscribe = store?.subscribe(refresh)
			refresh()
			return () => {
				unsubscribe?.()
			}
		},
	}
}

export { createArtScene }
export type { ArtScene }
