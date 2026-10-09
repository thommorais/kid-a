import { prefersReducedMotion } from '@journ/lift/prefers-reduced-motion'
import { type RefObject, useEffect, useRef } from 'react'
import { createRenderer } from '../adapters/webgl/renderer'
import { browserFrames } from '../adapters/dom/frames'
import { openPointer } from '../adapters/dom/pointer-source'
import { watchResize, watchVisibility } from '../adapters/dom/watch-canvas'
import { runShader } from '../application/run-shader'
import type { DrawCall, Shader, Uniforms } from '../domain/shader'

type Scene = { readonly uniforms: Uniforms; readonly call: DrawCall }

const useShaderCanvas = (shader: Shader, uniforms: Uniforms, call: DrawCall): RefObject<HTMLCanvasElement | null> => {
	const ref = useRef<HTMLCanvasElement>(null)
	const key = JSON.stringify({ uniforms, call } satisfies Scene)

	useEffect(() => {
		const canvas = ref.current
		if (!canvas) return

		const scene = JSON.parse(key) as Scene
		const renderer = createRenderer(canvas, shader, scene.uniforms, scene.call)
		if (!renderer) return

		const stop = runShader(shader, {
			renderer,
			frames: browserFrames,
			now: () => performance.now(),
			reducedMotion: prefersReducedMotion,
			openPointer: openPointer(canvas),
			watchResize: watchResize(canvas),
			watchVisibility: watchVisibility(canvas),
		})

		return () => {
			stop()
			renderer.dispose()
		}
	}, [shader, key])

	return ref
}

export { useShaderCanvas }
