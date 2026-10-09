import { type RefObject, useEffect, useRef } from 'react'
import { browserEnvironment } from '../adapters/dom/environment'
import { createGpuRenderer } from '../adapters/webgpu/renderer'
import { runShader } from '../application/run-shader'
import type { DrawCall, Uniforms, WgslShader } from '../domain/shader'

type Scene = { readonly uniforms: Uniforms; readonly call: DrawCall }

const useGpuCanvas = (shader: WgslShader, uniforms: Uniforms, call: DrawCall): RefObject<HTMLCanvasElement | null> => {
	const ref = useRef<HTMLCanvasElement>(null)
	const key = JSON.stringify({ uniforms, call } satisfies Scene)

	useEffect(() => {
		const canvas = ref.current
		if (!canvas) return

		const scene = JSON.parse(key) as Scene
		const state: { cancelled: boolean; release: () => void } = { cancelled: false, release: () => undefined }

		void createGpuRenderer(canvas, shader, scene.uniforms, scene.call).then(renderer => {
			if (!renderer) return
			if (state.cancelled) return renderer.dispose()
			const stop = runShader(shader, { renderer, ...browserEnvironment(canvas) })
			state.release = () => {
				stop()
				renderer.dispose()
			}
		})

		return () => {
			state.cancelled = true
			state.release()
		}
	}, [shader, key])

	return ref
}

export { useGpuCanvas }
