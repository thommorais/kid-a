import type { Playback } from '../domain/shader'
import type { Environment, Scene, SceneRenderer, SceneSource, Unsubscribe } from '../ports'
import { runShader } from './run-shader'

const runArt = (
	shader: Playback,
	renderer: SceneRenderer,
	source: SceneSource,
	initial: Scene,
	environment: Omit<Environment, 'renderer'>,
): Unsubscribe => {
	let current = initial
	return runShader(shader, {
		...environment,
		watchChanges: source.subscribe,
		renderer: {
			...renderer,
			draw: (time, pointer) => {
				const next = source.getScene()
				if (next !== current) {
					renderer.update(next.uniforms, next.call)
					current = next
				}
				renderer.draw(time, pointer)
			},
		},
	})
}

export { runArt }
