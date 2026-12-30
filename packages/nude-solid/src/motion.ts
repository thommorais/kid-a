import { onCleanup } from 'solid-js'
import { outQuad, play, reducedMotion } from './lib/animation.js'

type MotionStep = {
	opacity?: number[]
	scale?: number[]
	translateX?: (number | string)[]
	translateY?: (number | string)[]
	duration?: number
	delay?: number
	ease?: string
}

type MotionPreset = {
	enter: (element: HTMLElement) => MotionStep
	exit: (element: HTMLElement) => MotionStep
	backdrop?: number
}

const pop: MotionPreset = {
	enter: () => ({ opacity: [0, 1], scale: [0.96, 1], duration: 200, ease: 'outQuad' }),
	exit: () => ({ opacity: [1, 0], scale: [1, 0.96], duration: 150, ease: 'inQuad' }),
}

const expand: MotionPreset = {
	enter: () => ({ opacity: [0, 1], translateY: [-4, 0], duration: 120, ease: 'outQuad' }),
	exit: () => ({ opacity: [1, 0], translateY: [0, -4], duration: 100, ease: 'inQuad' }),
}

const sheetEase = 'cubic-bezier(0.32, 0.72, 0, 1)'
const slide = (element: HTMLElement, from: string, to: string): MotionStep => ({
	...(element.dataset.side === 'right' ? { translateX: [from, to] } : { translateY: [from, to] }),
	duration: 500,
	ease: sheetEase,
})

const sheet: MotionPreset = {
	enter: element => slide(element, '100%', '0%'),
	exit: element => slide(element, '0%', '100%'),
	backdrop: 500,
}

const easing = (ease = 'outQuad') => {
	if (ease === 'outQuad') return outQuad
	if (ease === 'inQuad') return 'cubic-bezier(0.333333, 0, 0.666667, 0.333333)'
	if (ease === 'outExpo') return 'cubic-bezier(0.16, 1, 0.3, 1)'
	return ease
}

const length = (value: number | string = 0) => (typeof value === 'number' ? `${value}px` : value)

const keyframes = ({ opacity, scale, translateX, translateY }: MotionStep): PropertyIndexedKeyframes => {
	const frames: PropertyIndexedKeyframes = {}
	if (opacity) frames.opacity = opacity
	if (scale) frames.scale = scale
	// The drawer owns the independent CSS translate property during a drag.
	if (translateX || translateY) {
		frames.transform = Array.from(
			{ length: Math.max(translateX?.length ?? 0, translateY?.length ?? 0) },
			(_, i) => `translate(${length(translateX?.[i])}, ${length(translateY?.[i])})`,
		)
	}
	return frames
}

const createMotion = (preset: MotionPreset): ((element: HTMLElement) => void) => {
	let observer: MutationObserver | undefined
	let current: Animation | undefined
	let backdrop: Animation | undefined
	const stop = () => {
		current?.cancel()
		backdrop?.cancel()
		current = undefined
		backdrop = undefined
	}
	onCleanup(() => {
		observer?.disconnect()
		stop()
	})
	return element => {
		observer?.disconnect()
		stop()
		if (typeof MutationObserver === 'undefined') return
		let open = element.dataset.state === 'open'
		observer = new MutationObserver(() => {
			const next = element.dataset.state === 'open'
			if (next === open) return
			open = next
			stop()
			if (reducedMotion() || typeof element.animate !== 'function') return
			const step = open ? preset.enter(element) : preset.exit(element)
			// Hold the exit pose until presence hides the element, including longer backdrop fades.
			const fill = open ? 'backwards' : 'both'
			current = play(element, keyframes(step), {
				duration: step.duration ?? 1000,
				delay: step.delay ?? 0,
				easing: easing(step.ease),
				fill,
			})
			if (preset.backdrop) {
				backdrop = play(
					element,
					{ opacity: open ? [0, 1] : [1, 0] },
					{
						duration: preset.backdrop,
						easing: 'ease-out',
						pseudoElement: '::backdrop',
						fill,
					},
				)
			}
		})
		observer.observe(element, { attributes: true, attributeFilter: ['data-state'] })
	}
}

export { createMotion, expand, pop, sheet }
export type { MotionPreset }
