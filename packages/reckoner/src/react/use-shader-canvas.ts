import { type RefObject, useEffect, useRef } from 'react'
import { createRenderer } from '../adapters/webgl/renderer'
import { browserEnvironment } from '../adapters/dom/environment'
import { runArt } from '../application/run-art'
import type { Shader } from '../domain/shader'
import type { SceneSource } from '../ports'

const useShaderCanvas = (shader: Shader, source: SceneSource): RefObject<HTMLCanvasElement | null> => {
	const ref = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const canvas = ref.current
		if (!canvas) return

		const scene = source.getScene()
		const renderer = createRenderer(canvas, shader, scene.uniforms, scene.call)
		if (!renderer) return

		const stop = runArt(shader, renderer, source, scene, browserEnvironment(canvas))

		return () => {
			stop()
			renderer.dispose()
		}
	}, [shader, source])

	return ref
}

export { useShaderCanvas }
