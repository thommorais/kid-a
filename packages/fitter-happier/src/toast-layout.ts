import type { ToastId, ToastPosition } from './toast-store.js'

type SwipeDirection = 'top' | 'right' | 'bottom' | 'left'
type SwipeOut = 'up' | 'down' | 'left' | 'right'
type Axis = 'x' | 'y'
type Point = { x: number; y: number }
type ToastHeight = { id: ToastId; height: number }
type Side = 'top' | 'right' | 'bottom' | 'left'
type Offset = number | string | Partial<Record<Side, number | string>>

const SWIPE_THRESHOLD = 45
const SWIPE_VELOCITY = 0.11
const VIEWPORT_OFFSET = '24px'
const MOBILE_VIEWPORT_OFFSET = '16px'
const SIDES: readonly Side[] = ['top', 'right', 'bottom', 'left']

const defaultSwipeDirections = (position: ToastPosition): SwipeDirection[] =>
	position.split('-').filter((part): part is SwipeDirection => part !== 'center')

const lockAxis = (delta: Point): Axis | undefined => {
	if (Math.abs(delta.x) <= 1 && Math.abs(delta.y) <= 1) return undefined
	return Math.abs(delta.x) > Math.abs(delta.y) ? 'x' : 'y'
}

const dampen = (delta: number): number => {
	const damped = delta * (1 / (1.5 + Math.abs(delta) / 20))
	return Math.abs(damped) < Math.abs(delta) ? damped : delta
}

const follow = (
	delta: number,
	before: SwipeDirection,
	after: SwipeDirection,
	directions: readonly SwipeDirection[],
): number => {
	if (!directions.includes(before) && !directions.includes(after)) return 0
	const allowed = (directions.includes(before) && delta < 0) || (directions.includes(after) && delta > 0)
	return allowed ? delta : dampen(delta)
}

const swipeAmount = (delta: Point, axis: Axis | undefined, directions: readonly SwipeDirection[]): Point => {
	if (axis === 'x') return { x: follow(delta.x, 'left', 'right', directions), y: 0 }
	if (axis === 'y') return { x: 0, y: follow(delta.y, 'top', 'bottom', directions) }
	return { x: 0, y: 0 }
}

type SwipeInput = {
	axis: Axis | undefined
	amount: Point
	elapsed: number
	directions: readonly SwipeDirection[]
}

const swipeOutcome = (input: SwipeInput): SwipeOut | undefined => {
	if (!input.axis) return undefined
	const amount = input.axis === 'x' ? input.amount.x : input.amount.y
	const toward: SwipeDirection = input.axis === 'x' ? (amount > 0 ? 'right' : 'left') : amount > 0 ? 'bottom' : 'top'
	if (!input.directions.includes(toward)) return undefined
	const velocity = Math.abs(amount) / Math.max(input.elapsed, 1)
	if (Math.abs(amount) < SWIPE_THRESHOLD && velocity <= SWIPE_VELOCITY) return undefined
	if (input.axis === 'x') return toward === 'right' ? 'right' : 'left'
	return toward === 'bottom' ? 'down' : 'up'
}

const stackOffset = (heights: readonly ToastHeight[], id: ToastId, gap: number): number => {
	const index = heights.findIndex(entry => entry.id === id)
	if (index <= 0) return 0
	return heights.slice(0, index).reduce((total, entry) => total + entry.height, 0) + index * gap
}

const toLength = (value: number | string): string => (typeof value === 'number' ? `${value}px` : value)

const viewportOffsets = (offset: Offset | undefined, mobileOffset: Offset | undefined): Record<string, string> => {
	const sides = (prefix: string, value: Offset | undefined, fallback: string) =>
		Object.fromEntries(
			SIDES.map(side => {
				if (value === undefined) return [`${prefix}-${side}`, fallback]
				if (typeof value !== 'object') return [`${prefix}-${side}`, toLength(value)]
				const own = value[side]
				return [`${prefix}-${side}`, own === undefined ? fallback : toLength(own)]
			}),
		)
	return {
		...sides('--offset', offset, VIEWPORT_OFFSET),
		...sides('--mobile-offset', mobileOffset, MOBILE_VIEWPORT_OFFSET),
	}
}

type ToastFrame = {
	y: 'top' | 'bottom'
	x: 'left' | 'center' | 'right'
	index: number
	count: number
	gap: number
	offset: number
	initialHeight: number | 'auto'
	frontHeight: number
	visible: boolean
	mounted: boolean
	expanded: boolean
	removed: boolean
	swiping: boolean
	swipeOut: SwipeOut | undefined
	swipe: Point
	reducedMotion: boolean
}

const MOVE = 'transform 400ms, opacity 400ms, height 400ms, box-shadow 200ms'
const DROP = 'transform 500ms, opacity 200ms'
const SLIDE_OUT = 'transform 200ms ease-out, opacity 200ms ease-out'

const placed = (frame: ToastFrame): { transform: string; height?: string } => {
	const lift = frame.y === 'top' ? 1 : -1
	if (!frame.mounted) return { transform: `translateY(${frame.y === 'top' ? '-100%' : '100%'})` }
	if (frame.expanded) {
		const height = frame.initialHeight === 'auto' ? 'auto' : `${frame.initialHeight}px`
		return { transform: `translateY(${lift * frame.offset}px)`, height }
	}
	if (frame.index === 0) return { transform: 'translateY(0px)' }
	const scale = Number((1 - frame.index * 0.05).toFixed(4))
	return {
		transform: `translateY(${lift * frame.gap * frame.index}px) scale(${scale})`,
		height: `${frame.frontHeight}px`,
	}
}

const slideOut = (base: string, direction: SwipeOut, swipe: Point): string => {
	const x =
		direction === 'right'
			? `calc(${swipe.x}px + 100%)`
			: direction === 'left'
				? `calc(${swipe.x}px - 100%)`
				: `${swipe.x}px`
	const y =
		direction === 'down'
			? `calc(${swipe.y}px + 100%)`
			: direction === 'up'
				? `calc(${swipe.y}px - 100%)`
				: `${swipe.y}px`
	return `${base} translate(${x}, ${y})`
}

const removedTransform = (frame: ToastFrame): { transform: string; transition?: string } => {
	const lift = frame.y === 'top' ? 1 : -1
	if (frame.index === 0) return { transform: `translateY(${frame.y === 'top' ? '-100%' : '100%'})` }
	if (frame.expanded) return { transform: `translateY(calc(${lift * frame.offset}px + ${-lift * 100}%))` }
	return { transform: 'translateY(40%)', transition: DROP }
}

const toastStyle = (frame: ToastFrame): Record<string, string> => {
	const base = placed(frame)
	const style: Record<string, string> = {
		position: 'absolute',
		[frame.y]: '0',
		'z-index': String(frame.count - frame.index),
		'touch-action': 'none',
		opacity: frame.mounted ? '1' : '0',
		transform: base.transform,
		transition: MOVE,
	}
	if (frame.x !== 'center') style[frame.x] = '0'
	if (base.height) style.height = base.height
	if (frame.swipeOut) {
		Object.assign(style, {
			transform: slideOut(base.transform, frame.swipeOut, frame.swipe),
			opacity: '0',
			transition: SLIDE_OUT,
		})
	} else if (frame.removed) {
		Object.assign(style, { transition: MOVE, ...removedTransform(frame), opacity: '0' })
	} else if (frame.swiping) {
		Object.assign(style, {
			transform: `${base.transform} translate(${frame.swipe.x}px, ${frame.swipe.y}px)`,
			transition: 'none',
		})
	}
	if (!frame.visible) Object.assign(style, { opacity: '0', 'pointer-events': 'none' })
	if (frame.reducedMotion) style.transition = 'none'
	return style
}

type ListFrame = {
	y: 'top' | 'bottom'
	x: 'left' | 'center' | 'right'
	mobile: boolean
	width: number
	gap: number
	frontHeight: number
}

const listStyle = (frame: ListFrame): Record<string, string> => {
	const prefix = frame.mobile ? '--mobile-offset' : '--offset'
	const style: Record<string, string> = {
		position: 'fixed',
		margin: '0',
		padding: '0',
		'list-style': 'none',
		outline: 'none',
		'z-index': '999999999',
		'box-sizing': 'border-box',
		width: frame.mobile ? 'auto' : `${frame.width}px`,
		'--width': `${frame.width}px`,
		'--gap': `${frame.gap}px`,
		'--front-toast-height': `${frame.frontHeight}px`,
		[frame.y]: `var(${prefix}-${frame.y})`,
	}
	if (frame.mobile) {
		style.left = 'var(--mobile-offset-left)'
		style.right = 'var(--mobile-offset-right)'
	} else if (frame.x === 'center') {
		style.left = '50%'
		style.transform = 'translateX(-50%)'
	} else {
		style[frame.x] = `var(--offset-${frame.x})`
	}
	return style
}

export {
	MOBILE_VIEWPORT_OFFSET,
	listStyle,
	VIEWPORT_OFFSET,
	dampen,
	defaultSwipeDirections,
	lockAxis,
	stackOffset,
	swipeAmount,
	swipeOutcome,
	toastStyle,
	viewportOffsets,
}
export type { Axis, ListFrame, Offset, Point, SwipeDirection, SwipeOut, ToastFrame, ToastHeight }
