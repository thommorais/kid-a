type Side = 'top' | 'right' | 'bottom' | 'left'
type Align = 'start' | 'center' | 'end'
type Rect = { readonly top: number; readonly bottom: number; readonly left: number; readonly right: number }
type Size = { readonly width: number; readonly height: number }

type FloatingInput = {
	anchor: Rect
	floating: Size
	viewport: Size
	side: Side
	align: Align
	sideOffset?: number
	alignOffset?: number
	avoidCollisions?: boolean
	collisionPadding?: number
}

type FloatingPlacement = { top: number; left: number; side: Side; align: Align }

const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }

const mainPosition = (input: FloatingInput, side: Side): number => {
	const offset = input.sideOffset ?? 0
	if (side === 'bottom') return input.anchor.bottom + offset
	if (side === 'top') return input.anchor.top - input.floating.height - offset
	if (side === 'right') return input.anchor.right + offset
	return input.anchor.left - input.floating.width - offset
}

const crossPosition = (input: FloatingInput, side: Side): number => {
	const vertical = side === 'top' || side === 'bottom'
	const start = vertical ? input.anchor.left : input.anchor.top
	const end = vertical ? input.anchor.right : input.anchor.bottom
	const size = vertical ? input.floating.width : input.floating.height
	const offset = input.alignOffset ?? 0
	if (input.align === 'start') return start + offset
	if (input.align === 'end') return end - size - offset
	return start + (end - start) / 2 - size / 2
}

const fits = (input: FloatingInput, side: Side, position: number): boolean => {
	const padding = input.collisionPadding ?? 0
	const vertical = side === 'top' || side === 'bottom'
	const size = vertical ? input.floating.height : input.floating.width
	const limit = vertical ? input.viewport.height : input.viewport.width
	return position >= padding && position + size <= limit - padding
}

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(value, Math.max(min, max)))

const placeFloating = (input: FloatingInput): FloatingPlacement => {
	const avoid = input.avoidCollisions ?? true
	const padding = input.collisionPadding ?? 0
	let side = input.side
	let main = mainPosition(input, side)
	if (avoid && !fits(input, side, main)) {
		const flipped = OPPOSITE[side]
		const other = mainPosition(input, flipped)
		if (fits(input, flipped, other)) {
			side = flipped
			main = other
		}
	}
	const vertical = side === 'top' || side === 'bottom'
	let cross = crossPosition(input, side)
	if (avoid) {
		const size = vertical ? input.floating.width : input.floating.height
		const limit = vertical ? input.viewport.width : input.viewport.height
		cross = clamp(cross, padding, limit - size - padding)
	}
	return vertical
		? { top: main, left: cross, side, align: input.align }
		: { top: cross, left: main, side, align: input.align }
}

export { placeFloating }
export type { Align, FloatingInput, FloatingPlacement, Rect, Side, Size }
