import { createSignal, createEffect, createMemo } from 'solid-js'

type State = {
	isIntersecting: boolean
	entry?: IntersectionObserverEntry
}

type IntersectionObserverOptions = {
	root?: Element | Document | null
	rootMargin?: string
	threshold?: number | number[]
	freezeOnceVisible?: boolean
	onChange?: (isIntersecting: boolean, entry: IntersectionObserverEntry) => void
	initialIsIntersecting?: boolean
}

export function createIntersectionObserver(options: IntersectionObserverOptions = {}) {
	const [element, setElement] = createSignal<Element | null>(null)
	const [state, setState] = createSignal<State>({ isIntersecting: options.initialIsIntersecting ?? false })
	const frozen = createMemo(() => !!options.freezeOnceVisible && state().entry?.isIntersecting === true)
	createEffect(
		() => ({
			node: element(),
			frozen: frozen(),
			threshold: options.threshold ?? 0,
			root: options.root ?? null,
			rootMargin: options.rootMargin ?? '0%',
		}),
		({ node, frozen, ...init }) => {
			if (!node || frozen || typeof IntersectionObserver === 'undefined') return
			const observer = new IntersectionObserver(entries => {
				for (const entry of entries) {
					const isIntersecting = entry.isIntersecting && observer.thresholds.some(t => entry.intersectionRatio >= t)
					setState({ isIntersecting, entry })
					options.onChange?.(isIntersecting, entry)
				}
			}, init)
			observer.observe(node)
			return () => observer.disconnect()
		},
	)
	const ref = (node?: Element | null) => {
		setElement(node ?? null)
		if (!node && !options.freezeOnceVisible) setState({ isIntersecting: options.initialIsIntersecting ?? false })
	}
	const isIntersecting = () => state().isIntersecting
	const entry = () => state().entry
	return Object.assign([ref, isIntersecting, entry] as const, { ref, isIntersecting, entry })
}
