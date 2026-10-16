import type { Playback } from '../domain/shader'
import type { Environment, Scene, SceneRenderer, SceneSource, Unsubscribe } from '../ports'
import { runShader } from './run-shader'
import { createSceneTransition } from './scene-transition'

const runArt = (
	shader: Playback,
	renderer: SceneRenderer,
	source: SceneSource,
	initial: Scene,
	environment: Omit<Environment, 'renderer'>,
): Unsubscribe => {
	let current = initial
	let displayed = initial
	const transition = createSceneTransition(initial, shader.animated === false ? undefined : source.transition)
	return runShader(shader, {
		...environment,
		watchChanges: listener =>
			source.subscribe(() => {
				const next = source.getScene()
				transition.set(next, environment.now() / 1000)
				current = next
				listener()
			}),
		renderer: {
			...renderer,
			draw: (time, pointer) => {
				const next = source.getScene()
				if (next !== current) {
					transition.set(next, time)
					current = next
				}
				const scene = transition.sample(time, environment.reducedMotion())
				if (scene !== displayed) {
					renderer.update(scene.uniforms, scene.call)
					displayed = scene
				}
				renderer.draw(time, pointer)
			},
		},
	})
}

export { runArt }
