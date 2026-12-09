import { createEffect, createMemo, createSignal, untrack, type Accessor } from 'solid-js'

type PresenceOptions = {
	open: Accessor<boolean>
	element: Accessor<Element | undefined>
}

type Presence = {
	present: Accessor<boolean>
	exiting: Accessor<boolean>
	state: Accessor<'open' | 'closed'>
}

type AnimationHost = Element & { getAnimations: (options?: GetAnimationsOptions) => Animation[] }

const settleLimit = 10_000
const settleRounds = 10

const canObserve = (element: Element | undefined): element is AnimationHost =>
	!!element?.isConnected && typeof (element as Partial<AnimationHost>).getAnimations === 'function'

const pendingAnimations = (element: AnimationHost): Animation[] =>
	element
		.getAnimations({ subtree: true })
		.filter(
			animation =>
				animation.effect?.getComputedTiming().endTime !== Infinity &&
				animation.playState !== 'paused' &&
				animation.playbackRate !== 0,
		)

const settleAnimations = async (element: AnimationHost, cancelled: () => boolean): Promise<void> => {
	let timeout: ReturnType<typeof setTimeout> | undefined
	let expired = false
	const deadline = new Promise<void>(resolve => {
		timeout = setTimeout(() => {
			expired = true
			resolve()
		}, settleLimit)
	})
	try {
		for (let round = 0; round < settleRounds && !expired && !cancelled(); round++) {
			const animations = pendingAnimations(element)
			if (animations.length === 0) return
			await Promise.race([Promise.allSettled(animations.map(animation => animation.finished)), deadline])
		}
	} finally {
		clearTimeout(timeout)
	}
}

const nextFrame = (): Promise<void> => new Promise(resolve => requestAnimationFrame(() => resolve()))

const createPresence = (options: PresenceOptions): Presence => {
	const generation = createMemo<number>(previous => {
		options.open()
		return previous === undefined ? 0 : previous + 1
	})
	const [exitedIn, setExitedIn] = createSignal(0)

	const present = createMemo(() => options.open() || (generation() > 0 && exitedIn() !== generation()))
	const exiting = createMemo(() => present() && !options.open())

	createEffect(
		() => (options.open() ? undefined : generation()),
		exit => {
			if (exit === undefined || exit === 0) return
			let cancelled = false
			const isCancelled = () => cancelled
			void nextFrame()
				.then(() => {
					const element = untrack(options.element)
					if (!isCancelled() && canObserve(element)) return settleAnimations(element, isCancelled)
				})
				.then(() => {
					if (!isCancelled()) setExitedIn(exit)
				})
			return () => {
				cancelled = true
			}
		},
	)

	return {
		present,
		exiting,
		state: () => (options.open() ? 'open' : 'closed'),
	}
}

export { createPresence, settleAnimations }
export type { Presence, PresenceOptions }
