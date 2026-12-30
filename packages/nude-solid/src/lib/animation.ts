const reducedMotion = (): boolean =>
	typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

const outQuad = 'cubic-bezier(0.333333, 0.666667, 0.666667, 1)'

const play = (element: HTMLElement, frames: PropertyIndexedKeyframes, options: KeyframeAnimationOptions) => {
	const animation = element.animate(frames, options)
	// Cancelling an interrupted animation rejects its finished promise.
	animation?.finished.catch(() => undefined)
	return animation
}

export { outQuad, play, reducedMotion }
