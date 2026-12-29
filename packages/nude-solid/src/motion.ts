import { waapi, type WAAPIAnimation } from 'animejs'
import { onCleanup } from 'solid-js'

type Params = Parameters<typeof waapi.animate>[1]

type MotionPreset = {
	enter: (element: HTMLElement) => Params
	exit: (element: HTMLElement) => Params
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

const reducedMotion = (): boolean =>
	typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

const fadeBackdrop = (element: HTMLElement, duration: number, open: boolean): Animation | undefined => {
	const animation = element.animate(
		{ opacity: open ? [0, 1] : [1, 0] },
		{ duration, easing: 'ease-out', pseudoElement: '::backdrop' },
	) as Animation | undefined
	Promise.resolve(animation?.finished).catch(() => undefined)
	return animation
}

const stop = (animation: WAAPIAnimation | undefined): void => {
	if (!animation) return
	for (const native of animation.animations) native.finished.catch(() => undefined)
	animation.revert()
}

const createMotion = (preset: MotionPreset): ((element: HTMLElement) => void) => {
	let observer: MutationObserver | undefined
	let current: WAAPIAnimation | undefined
	let backdrop: Animation | undefined
	onCleanup(() => {
		observer?.disconnect()
		stop(current)
		backdrop?.cancel()
	})
	return element => {
		observer?.disconnect()
		if (typeof MutationObserver === 'undefined') return
		let open = element.dataset.state === 'open'
		observer = new MutationObserver(() => {
			const next = element.dataset.state === 'open'
			if (next === open) return
			open = next
			stop(current)
			current = undefined
			backdrop?.cancel()
			backdrop = undefined
			if (reducedMotion() || typeof element.animate !== 'function') return
			const animation = waapi.animate(element, open ? preset.enter(element) : preset.exit(element))
			current = animation
			if (preset.backdrop) backdrop = fadeBackdrop(element, preset.backdrop, open)
			if (open)
				animation
					.then(() => {
						if (current !== animation) return
						stop(animation)
						current = undefined
					})
					.catch(() => undefined)
		})
		observer.observe(element, { attributes: true, attributeFilter: ['data-state'] })
	}
}

export { createMotion, expand, pop }
export type { MotionPreset }
