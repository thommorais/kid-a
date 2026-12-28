import { prefersReducedMotion } from '@journ/lift/prefers-reduced-motion'
import { mountArt, type Shader, type SceneSource } from '@journ/reckoner-core'
import { type RefObject, useEffect, useRef } from 'react'

const useShaderCanvas = (
	shader: Shader,
	source: SceneSource,
	fallback?: () => void,
): RefObject<HTMLCanvasElement | null> => {
	const ref = useRef<HTMLCanvasElement>(null)
	useEffect(() => {
		if (ref.current) return mountArt(ref.current, shader, source, prefersReducedMotion, fallback)
	}, [shader, source, fallback])
	return ref
}

export { useShaderCanvas }
