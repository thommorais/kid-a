import { useLayoutEffect, useState, type RefObject } from 'react'

const useOrderedParts = <T extends HTMLElement>(
	root: RefObject<HTMLElement | null>,
	part: string,
	owner: string,
): T[] => {
	const [items, setItems] = useState<T[]>([])
	useLayoutEffect(() => {
		const node = root.current
		if (!node) return
		const sync = () => {
			const next = Array.from(node.querySelectorAll<T>(part)).filter(item => item.closest(owner) === node)
			setItems(previous =>
				previous.length === next.length && previous.every((item, i) => item === next[i]) ? previous : next,
			)
		}
		sync()
		const observer = new MutationObserver(sync)
		observer.observe(node, { childList: true, subtree: true })
		return () => observer.disconnect()
	}, [root, part, owner])
	return items
}

const useFormReset = (root: RefObject<HTMLElement | null>, form: string | undefined, reset: () => void): void => {
	useLayoutEffect(() => {
		const node = root.current
		const owner = form ? node?.ownerDocument.getElementById(form) : node?.closest('form')
		if (!owner) return
		const handleReset = (event: Event) => {
			if (!event.defaultPrevented) reset()
		}
		owner.addEventListener('reset', handleReset)
		return () => owner.removeEventListener('reset', handleReset)
	}, [root, form, reset])
}

export { useOrderedParts, useFormReset }
