import { type RefObject, useEffect, useRef } from 'react'
import { browserEnvironment } from '../adapters/dom/environment'
import { createGpuRenderer } from '../adapters/webgpu/renderer'
import { runArt } from '../application/run-art'
import type { WgslShader } from '../domain/shader'
import type { SceneSource } from '../ports'

const useGpuCanvas = (shader: WgslShader, source: SceneSource): RefObject<HTMLCanvasElement | null> => {
	const ref = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const canvas = ref.current
		if (!canvas) return

		const scene = source.getScene()
		const controller = new AbortController()
		const state: { cancelled: boolean; release: () => void } = { cancelled: false, release: () => undefined }

		void createGpuRenderer(canvas, shader, scene.uniforms, scene.call, controller.signal).then(renderer => {
			if (!renderer) return
			if (state.cancelled) return renderer.dispose()
			const stop = runArt(shader, renderer, source, scene, browserEnvironment(canvas))
			state.release = () => {
				stop()
				renderer.dispose()
			}
		})

		return () => {
			controller.abort()
			state.cancelled = true
			state.release()
		}
	}, [shader, source])

	return ref
}

export { useGpuCanvas }
