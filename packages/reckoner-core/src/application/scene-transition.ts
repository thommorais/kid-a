import type { ArtTransition } from '../domain/art'
import type { Scene } from '../ports'

type SceneTransition = {
	readonly sample: (time: number, immediate?: boolean) => Scene
	readonly set: (next: Scene, time: number) => void
}

const createSceneTransition = (initial: Scene, transition?: ArtTransition): SceneTransition => {
	let from = initial
	let target = initial
	let started = -Infinity

	const sample = (time: number, immediate = false): Scene => {
		if (!transition || immediate || time >= started + transition.duration) {
			from = target
			return target
		}
		const progress = Math.max(0, (time - started) / transition.duration)
		const eased = progress * progress * (3 - 2 * progress)
		const uniforms = { ...target.uniforms }
		for (const key of transition.uniforms) {
			const a = from.uniforms[key]
			const b = target.uniforms[key]
			if (typeof a === 'number' && typeof b === 'number') uniforms[key] = a + (b - a) * eased
		}
		const instances = transition.instances && uniforms[transition.instances]
		const call = typeof instances === 'number' ? { ...target.call, instances: Math.ceil(instances) } : target.call
		return { uniforms, call }
	}

	return {
		sample,
		set: (next: Scene, time: number) => {
			from = sample(time)
			target = next
			started = time
		},
	}
}

export { createSceneTransition }
