import { createEffect, createMemo, createSignal, untrack, type Accessor } from 'solid-js'

type PresenceOptions = {
	open: Accessor<boolean>
	element: Accessor<Element | undefined>
	returnFocus?: Accessor<HTMLElement | null | undefined>
	onExited?: () => void
}

type Presence = {
	present: Accessor<boolean>
	exiting: Accessor<boolean>
	starting: Accessor<boolean>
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
				animation.playState !== 'finished' &&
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
	const transition = createMemo<{ open: boolean; generation: number }>(previous => {
		const open = options.open()
		if (previous === undefined) return { open, generation: 0 }
		return previous.open === open ? previous : { open, generation: previous.generation + 1 }
	})
	const generation = () => transition().generation
	const [exitedIn, setExitedIn] = createSignal(0)
	const [startedIn, setStartedIn] = createSignal(0)

	const present = createMemo(() => options.open() || (generation() > 0 && exitedIn() !== generation()))
	const exiting = createMemo(() => present() && !options.open())
	const starting = createMemo(() => options.open() && startedIn() !== generation())

	createEffect(
		() => (options.open() ? generation() : undefined),
		enter => {
			if (enter === undefined || enter === 0) return
			let timeout: ReturnType<typeof setTimeout> | undefined
			const frame = requestAnimationFrame(() => {
				timeout = setTimeout(() => setStartedIn(enter))
			})
			return () => {
				cancelAnimationFrame(frame)
				clearTimeout(timeout)
			}
		},
	)

	createEffect(
		() => (options.open() ? undefined : generation()),
		exit => {
			if (exit === undefined || exit === 0) return
			const element = untrack(options.element)
			const target = options.returnFocus && untrack(options.returnFocus)
			if (target && element?.contains(document.activeElement)) target.focus()
			let cancelled = false
			const isCancelled = () => cancelled
			void nextFrame()
				.then(() => {
					const current = untrack(options.element)
					if (!isCancelled() && canObserve(current)) return settleAnimations(current, isCancelled)
				})
				.then(() => {
					if (isCancelled()) return
					setExitedIn(exit)
					options.onExited?.()
				})
			return () => {
				cancelled = true
			}
		},
	)

	return {
		present,
		exiting,
		starting,
		state: () => (options.open() ? 'open' : 'closed'),
	}
}

export { createPresence, settleAnimations }
export type { Presence, PresenceOptions }
