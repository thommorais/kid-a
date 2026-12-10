import { createContext, createMemo, createSignal, onSettled, useContext, type Accessor } from 'solid-js'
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

const createRovingGroup = (options: { remember: boolean }): RovingGroup => {
	const [items, setItems] = createSignal<readonly RovingItem[]>([])
	const [remembered, setRemembered] = createSignal<string | null>(null)
	const stop = createMemo(() =>
		rovingStop(
			[...items()]
				.sort(inDocumentOrder)
				.map(item => ({ key: item.key(), disabled: item.disabled(), preferred: item.preferred() })),
			options.remember ? remembered() : null,
		),
	)
	return {
		register: item => {
			setItems(current => [...current, item])
			return () => setItems(current => current.filter(entry => entry !== item))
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
