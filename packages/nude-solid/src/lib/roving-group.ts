import { createContext, createMemo, createSignal, onCleanup, onSettled, useContext, type Accessor } from 'solid-js'
import { rovingStop } from '@journ/fitter-happier/roving'

type RovingItem = {
	key: Accessor<string>
	element: HTMLElement
	disabled: Accessor<boolean>
	preferred: Accessor<boolean>
}

type RovingGroup = {
	register: (item: RovingItem) => () => void
	remember: (key: string) => void
	stop: Accessor<string | null>
	ready: Accessor<boolean>
}

const inDocumentOrder = (a: RovingItem, b: RovingItem): number =>
	a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1

const layoutAttributes = ['hidden', 'class', 'style']

const commonAncestor = (elements: readonly HTMLElement[]): HTMLElement | undefined => {
	let root = elements[0]?.parentElement ?? undefined
	for (const element of elements.slice(1))
		while (root && !root.contains(element)) root = root.parentElement ?? undefined
	return root
}

const isFocusable = (element: HTMLElement): boolean =>
	!element.closest('[hidden]') &&
	(typeof element.checkVisibility === 'function'
		? element.checkVisibility({ visibilityProperty: true, checkVisibilityCSS: true })
		: element.isConnected)

const createRovingGroup = (options: { remember: boolean }): RovingGroup => {
	const [items, setItems] = createSignal<readonly RovingItem[]>([])
	const [remembered, setRemembered] = createSignal<string | null>(null)
	const [layout, setLayout] = createSignal(0)
	let observer: MutationObserver | undefined
	let sizes: ResizeObserver | undefined
	let watched: readonly RovingItem[] = []

	const watch = (next: readonly RovingItem[]) => {
		watched = next
		const relayout = () => setLayout(count => count + 1)
		if (typeof ResizeObserver !== 'undefined') {
			sizes?.disconnect()
			sizes ??= new ResizeObserver(relayout)
			for (const item of next) sizes.observe(item.element)
		}
		if (typeof MutationObserver === 'undefined') return
		observer?.disconnect()
		observer ??= new MutationObserver(relayout)
		const root = commonAncestor(next.map(item => item.element))
		if (root)
			observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: layoutAttributes })
	}
	onCleanup(() => {
		observer?.disconnect()
		sizes?.disconnect()
	})

	const stop = createMemo(() => {
		layout()
		return rovingStop(
			[...items()].sort(inDocumentOrder).map(item => ({
				key: item.key(),
				disabled: item.disabled(),
				preferred: item.preferred(),
				focusable: isFocusable(item.element),
			})),
			options.remember ? remembered() : null,
		)
	})
	return {
		register: item => {
			setItems(current => [...current, item])
			watch([...watched, item])
			return () => {
				setItems(current => current.filter(entry => entry !== item))
				watch(watched.filter(entry => entry !== item))
			}
		},
		remember: key => setRemembered(key),
		stop,
		ready: () => items().length > 0,
	}
}

const RovingContext = createContext<RovingGroup | null>(null)

const useRovingItem = (item: Omit<RovingItem, 'element'> & { element: () => HTMLElement | undefined }) => {
	const group = useContext(RovingContext)
	onSettled(() => {
		const element = item.element()
		if (!group || !element) return
		return group.register({ ...item, element })
	})
	return {
		tabindex: (fallback: () => number | undefined): number | undefined =>
			group?.ready() ? (group.stop() === item.key() ? 0 : -1) : fallback(),
		remember: () => group?.remember(item.key()),
	}
}

export { RovingContext, createRovingGroup, useRovingItem }
export type { RovingGroup, RovingItem }
