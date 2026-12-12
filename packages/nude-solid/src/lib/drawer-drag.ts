type ReleaseInput = {
	offset: number
	height: number
	elapsed: number
	viewport?: number
}

type ReleaseOutcome = 'close' | 'settle'
type DragIntent = 'pending' | 'drag' | 'scroll'

const VELOCITY_THRESHOLD = 0.4
const CLOSE_THRESHOLD = 0.25
const FLICK_MIN_DISTANCE = 24
const DRAG_SLOP = 4
const NO_DRAG = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], [data-drawer-no-drag]'

const dragOffset = (delta: number): number => Math.max(0, delta)

const releaseOutcome = ({ offset, height, elapsed, viewport = Infinity }: ReleaseInput): ReleaseOutcome => {
	if (offset <= 0) return 'settle'
	if (offset >= FLICK_MIN_DISTANCE && elapsed > 0 && offset / elapsed > VELOCITY_THRESHOLD) return 'close'
	return offset >= Math.min(height, viewport) * CLOSE_THRESHOLD ? 'close' : 'settle'
}

const dragIntent = (delta: number): DragIntent => {
	if (Math.abs(delta) < DRAG_SLOP) return 'pending'
	return delta > 0 ? 'drag' : 'scroll'
}

const canDrag = (target: Element, root: Element): boolean => {
	if (target.closest(NO_DRAG)) return false
	for (let element: Element | null = target; element; element = element.parentElement) {
		if (element.scrollTop > 0) return false
		if (element === root) break
	}
	return true
}

export { canDrag, dragIntent, dragOffset, releaseOutcome }
export type { DragIntent, ReleaseInput, ReleaseOutcome }
