import { placeFloating, type FloatingInput, type Rect } from '@journ/fitter-happier/floating'
import { useContext, useEffect, useLayoutEffect, useState, type RefObject, type ReactNode, type JSX } from 'react'
import { createPortal } from 'react-dom'
import { LayerContainer } from './dialog'

type PositionProps = Partial<Omit<FloatingInput, 'anchor' | 'floating' | 'viewport'>>
const LayerPortal = ({ children }: { children: ReactNode }): JSX.Element | null => {
	const parent = useContext(LayerContainer)
	const [container, setContainer] = useState<HTMLElement | null>(null)
	useEffect(() => {
		setContainer(parent?.current ?? document.body)
	}, [parent])
	return container ? createPortal(children, container) : null
}

const useAnchor = (
	open: boolean,
	anchor: RefObject<HTMLElement | null>,
	panel: RefObject<HTMLElement | null>,
	prefix: string,
	{ side = 'bottom', align = 'center', sideOffset, alignOffset, avoidCollisions, collisionPadding = 0 }: PositionProps,
	point?: Rect,
): void => {
	useLayoutEffect(() => {
		const node = panel.current
		const trigger = anchor.current
		if (!open || !node || (!point && !trigger)) return
		const view = node.ownerDocument.defaultView!
		const position = () => {
			const rect = point ?? trigger!.getBoundingClientRect()
			const viewport = { width: view.innerWidth, height: view.innerHeight }
			const placement = placeFloating({
				anchor: rect,
				floating: { width: node.offsetWidth, height: node.offsetHeight },
				viewport,
				side,
				align,
				sideOffset,
				alignOffset,
				avoidCollisions,
				collisionPadding,
			})
			const { top, left } = placement
			node.style.top = top + 'px'
			node.style.left = left + 'px'
			node.dataset.side = placement.side
			node.dataset.align = align
			const dimension = (key: string, value: number) =>
				node.style.setProperty('--radix-' + prefix + '-' + key, Math.max(0, value) + 'px')
			dimension('trigger-width', rect.right - rect.left)
			dimension('trigger-height', rect.bottom - rect.top)
			dimension(
				'content-available-height',
				(placement.side === 'top'
					? rect.top
					: placement.side === 'bottom'
						? viewport.height - rect.bottom
						: viewport.height) -
					collisionPadding -
					(sideOffset ?? 0),
			)
			dimension('content-available-width', viewport.width - 2 * collisionPadding)
		}
		position()
		const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(position)
		if (trigger) observer?.observe(trigger)
		observer?.observe(node)
		view.addEventListener('resize', position)
		view.addEventListener('scroll', position, true)
		return () => {
			observer?.disconnect()
			view.removeEventListener('resize', position)
			view.removeEventListener('scroll', position, true)
		}
	}, [open, anchor, panel, prefix, point, side, align, sideOffset, alignOffset, avoidCollisions, collisionPadding])
}
export { useAnchor, LayerPortal }
export type { PositionProps }
