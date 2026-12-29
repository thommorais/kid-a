import { browserEnvironment } from '../adapters/dom/environment'
import { createRenderer } from '../adapters/webgl/renderer'
import { createGpuRenderer } from '../adapters/webgpu/renderer'
import type { Shader } from '../domain/shader'
import type { SceneRenderer, SceneSource, Unsubscribe } from '../ports'
import { runArt } from './run-art'

// A canvas that acquired a WebGPU context cannot switch to WebGL. Ask the
// framework to mount a fresh canvas if initialization fails or the device is lost.
const mountArt = (
	canvas: HTMLCanvasElement,
	shader: Shader,
	source: SceneSource,
	reducedMotion: () => boolean,
	fallback?: () => void,
): Unsubscribe => {
	const scene = source.getScene()
	const start = (renderer: SceneRenderer): Unsubscribe => {
		const stop = runArt(shader, renderer, source, scene, browserEnvironment(canvas, reducedMotion))
		return () => {
			stop()
			renderer.dispose()
		}
	}

	if (!fallback || !navigator.gpu) {
		const renderer = createRenderer(canvas, shader, scene.uniforms, scene.call)
		return renderer ? start(renderer) : () => undefined
	}

	const controller = new AbortController()
	const { signal } = controller
	let release: Unsubscribe | undefined
	const fail = () => {
		if (!signal.aborted) fallback()
	}
	const initialize = async () => {
		const gpu = { ...shader, ...shader.wgsl }
		const renderer = await createGpuRenderer(canvas, gpu, scene.uniforms, scene.call, signal, fail)
		if (!renderer) return fail()
		if (signal.aborted) return renderer.dispose()
		try {
			release = start(renderer)
		} catch (error) {
			renderer.dispose()
			throw error
		}
	}
	void initialize().catch(fail)
	return () => {
		controller.abort()
		release?.()
	}
}

export { mountArt }
