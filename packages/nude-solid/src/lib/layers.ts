import { makeEventListener } from './event-listener.js'

type Layer = {
	contains: (target: Node) => boolean
	active: () => boolean
	el?: Element
	parent?: Layer
	exiting?: () => boolean
	modal?: boolean
	replaces?: boolean
	outsidePress?: 'pointerdown' | 'click'
	onEscape?: (event: KeyboardEvent) => void
	onOutsidePress?: (event: Event) => void
	onReplace?: () => void
	onParentClose?: () => void
}

type Point = { x: number; y: number }
type Plan = { dismissed: Layer[]; consume: boolean }

const touchSlop = 10
const stack: Layer[] = []
let stopListening: (() => void) | undefined

const activeLayers = (): Layer[] => stack.filter(layer => layer.active())

const insideTree = (layer: Layer, hops: Node[]): boolean =>
	hops.some(hop => layer.contains(hop)) ||
	activeLayers().some(other => other.parent === layer && insideTree(other, hops))

const plan = (hops: Node[]): Plan => {
	const dismissed: Layer[] = []
	let consume = false
	for (const layer of [...stack].reverse()) {
		if (layer.active()) {
			if (insideTree(layer, hops)) continue
			if (layer.modal) consume = true
			dismissed.push(layer)
		} else if (layer.exiting?.()) {
			if (insideTree(layer, hops)) break
			if (layer.modal) {
				consume = true
				break
			}
		}
	}
	return { dismissed, consume }
}

const dismiss = (event: Event, dismissed: Layer[]) => {
	for (const layer of dismissed) layer.onOutsidePress?.(event)
}

const hopsOf = (event: Event): Node[] => event.composedPath().filter((hop): hop is Node => hop instanceof Node)

const listen = (): (() => void) => {
	let touch: (Point & { hops: Node[] }) | undefined
	let pending: { layer: Layer; hops: Node[] } | undefined
	let swallowClick = false

	const stops = [
		makeEventListener(
			window,
			'pointerdown',
			event => {
				swallowClick = false
				pending = undefined
				const hops = hopsOf(event)
				if (hops.length === 0) return
				if (event.pointerType === 'touch') {
					touch = { x: event.clientX, y: event.clientY, hops }
					return
				}
				touch = undefined
				const { dismissed, consume } = plan(hops)
				if (consume) {
					event.preventDefault()
					swallowClick = true
				}
				if (dismissed[0]?.outsidePress === 'click') {
					if (event.button === 0) pending = { layer: dismissed[0], hops }
					return
				}
				dismiss(event, dismissed)
			},
			{ capture: true },
		),
		makeEventListener(
			window,
			'pointerup',
			event => {
				if (event.pointerType === 'touch') {
					const press = touch
					touch = undefined
					if (!press || Math.hypot(event.clientX - press.x, event.clientY - press.y) > touchSlop) return
					const { dismissed, consume } = plan(press.hops)
					if (consume) swallowClick = true
					dismiss(event, dismissed)
					return
				}
				const press = pending
				pending = undefined
				if (!press || !press.layer.active() || insideTree(press.layer, hopsOf(event))) return
				dismiss(event, plan(press.hops).dismissed)
			},
			{ capture: true },
		),
		makeEventListener(window, 'pointercancel', () => {
			touch = undefined
		}),
		makeEventListener(
			window,
			'click',
			event => {
				const swallow = swallowClick && event.detail > 0
				swallowClick = false
				if (!swallow) return
				event.preventDefault()
				event.stopPropagation()
			},
			{ capture: true },
		),
		makeEventListener(document, 'keydown', event => {
			if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return
			const top = activeLayers()
				.reverse()
				.find(layer => layer.onEscape)
			top?.onEscape?.(event)
		}),
	]
	return () => {
		for (const stop of stops) stop()
	}
}

const isAncestor = (layer: Layer, candidate: Layer): boolean => {
	for (let current = layer.parent; current; current = current.parent) if (current === candidate) return true
	return false
}

const closeDescendants = (layer: Layer): void => {
	for (const other of activeLayers()) if (isAncestor(other, layer)) (other.onParentClose ?? other.onReplace)?.()
}

const pushLayer = (layer: Layer): (() => void) => {
	if (layer.replaces) {
		const replaced = activeLayers().filter(other => other.onReplace && !isAncestor(layer, other))
		for (const other of replaced) other.onReplace?.()
	}
	stack.push(layer)
	stopListening ??= listen()
	let popped = false
	return () => {
		if (popped) return
		popped = true
		const index = stack.indexOf(layer)
		if (index !== -1) stack.splice(index, 1)
		if (stack.length === 0) {
			stopListening?.()
			stopListening = undefined
		}
	}
}

const findLayer = (target: Node): Layer | undefined =>
	activeLayers()
		.reverse()
		.find(layer => layer.contains(target))

export { closeDescendants, findLayer, pushLayer }
export type { Layer }
