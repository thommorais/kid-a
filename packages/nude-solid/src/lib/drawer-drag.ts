type DragAxis = 'x' | 'y'
const NO_DRAG = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], [data-drawer-no-drag]'

const canDrag = (target: Element, root: Element, axis: DragAxis = 'y'): boolean => {
	if (target.closest(NO_DRAG)) return false
	for (let element: Element | null = target; element; element = element.parentElement) {
		if ((axis === 'y' ? element.scrollTop : element.scrollLeft) > 0) return false
		if (element === root) break
	}
	return true
}

export { canDrag }
export type { DragAxis }
export { dragIntent, dragOffset, releaseOutcome } from '@journ/fitter-happier/drawer-drag'
export type { DragIntent, ReleaseInput, ReleaseOutcome } from '@journ/fitter-happier/drawer-drag'
