import { createEffect, createSignal } from 'solid-js'

type Dimensions = Readonly<{ width: number | null; height: number | null }>
const empty: Dimensions = Object.freeze({ width: null, height: null })

export function createMeasure() {
	const [element, ref] = createSignal<Element | null>(null)
	const [dimensions, set] = createSignal(empty)
	createEffect(element, node => {
		if (!node || typeof ResizeObserver === 'undefined') return
		const observer = new ResizeObserver(([entry]) => {
			const box = entry?.borderBoxSize?.[0]
			if (box) set(Object.freeze({ width: box.inlineSize, height: box.blockSize }))
		})
		observer.observe(node)
		return () => observer.disconnect()
	})
	return [ref, dimensions] as const
}
